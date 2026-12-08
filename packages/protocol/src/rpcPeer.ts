/**
 * A JSON-RPC peer for the Synaplug protocol, the same on both sides: the host
 * and the connector (through its runtime). It only knows its channel (`send`, and
 * the messages handed to it through `receive`): no process, no timer. A call's
 * deadline is the caller's business, through its `AbortSignal`.
 *
 * Rules:
 * - every incoming message is validated (envelope, then params or result
 *   against the schemas of `protocol.ts`); an invalid message calls
 *   `onProtocolError`, and the receiving peer treats the other one as faulty;
 * - a cancelled request sends `$/cancelRequest { id }` and rejects at once
 *   with a `RpcCallError` of code `REQUEST_CANCELLED`;
 * - a received request gets an `AbortSignal`, triggered by `$/cancelRequest`;
 * - `close(reason)` rejects every pending call and aborts every request being
 *   served.
 *
 * Pure module.
 */

import {
  RPC_ERRORS,
  classifyRpcMessage,
  rpcFailure,
  rpcNotification,
  rpcRequest,
  rpcSuccess,
  type RpcError,
  type RpcId,
} from './jsonRpc.js';
import {
  NOTIFICATION_SCHEMAS,
  REQUEST_SCHEMAS,
  type NotificationMethod,
  type NotificationParamsOf,
  type ParamsOf,
  type RequestMethod,
  type ResultOf,
} from './protocol.js';

/**
 * An error returned by the other peer, a cancellation, or a closed channel.
 *
 * It is used in both directions:
 * - {@link RpcPeer.request} rejects with an `RpcCallError` for every failure:
 *   an error response from the other side, a cancellation, a closed peer, a
 *   `send` that threw, invalid params, or a received result that does not
 *   match its schema;
 * - a request handler throws an `RpcCallError` to send a failure response
 *   with a chosen `code`, `message` and `data` (for example a
 *   `PROVIDER_ERROR`). The peer relays the three unchanged; its `message` is
 *   not cut, so a message longer than 4,096 characters makes the response
 *   invalid for the other peer.
 */
export class RpcCallError extends Error {
  /** The error code, usually one of {@link RPC_ERRORS}. */
  readonly code: number;
  /**
   * Additional information, as received or as given; never validated by the
   * peer. For `PROVIDER_ERROR`, a `ProviderErrorData`.
   */
  readonly data: unknown;
  /**
   * @param error - The error object (`code`, `message`, optional `data`). Its
   *   `message` becomes the `message` of this error, and its `name` is
   *   `"RpcCallError"`.
   */
  constructor(error: RpcError) {
    super(error.message);
    this.name = 'RpcCallError';
    this.code = error.code;
    this.data = error.data;
  }
}

/**
 * The handler of a request method, registered with {@link RpcPeer.handle}.
 *
 * It receives the parsed `params` (unknown members removed), and a context
 * with the `signal` of the request, aborted by `$/cancelRequest` or by
 * {@link RpcPeer.close}, and the request `id`, which the notifications that
 * refer to the request (`ai.delta`, `$/progress`) carry. It returns the
 * result of the method, or a promise of it; `undefined` is sent as `null`.
 * The result is checked against the method's result schema before it is
 * sent. To fail with a chosen code, it throws an {@link RpcCallError}.
 */
export type RequestHandler<M extends RequestMethod> = (
  params: ParamsOf<M>,
  context: { signal: AbortSignal; id: RpcId },
) => Promise<ResultOf<M>> | ResultOf<M>;

/**
 * The handler of a notification method, registered with {@link RpcPeer.on}.
 * It receives the parsed `params` (unknown members removed) and returns
 * nothing.
 */
export type NotificationHandler<M extends NotificationMethod> = (
  params: NotificationParamsOf<M>,
) => void;

/**
 * The options of an {@link RpcPeer}.
 *
 * Each side configures `accepts` with the lists of the other side: a host
 * accepts {@link PLUGIN_REQUESTS} and {@link PLUGIN_NOTIFICATIONS}, a
 * connector accepts {@link CORE_REQUESTS} and {@link CORE_NOTIFICATIONS}.
 * Nothing else in the peer depends on the side.
 */
export interface RpcPeerOptions {
  /**
   * Hands one outgoing message to the channel. The message is a plain object;
   * encoding and framing it is the channel's job. If `send` throws, the peer
   * treats the message as not sent.
   *
   * @param message - The message to send.
   */
  send(message: unknown): void;
  /**
   * Methods this peer is allowed to RECEIVE (requests and notifications).
   * A request outside `requests` is answered with `METHOD_NOT_FOUND`; a
   * notification outside `notifications` is a protocol error.
   */
  accepts: { requests: readonly RequestMethod[]; notifications: readonly NotificationMethod[] };
  /**
   * Creates an abort controller: supplied by the embedder, so this module stays pure.
   * The peer creates one for each request it serves.
   *
   * @returns A controller whose `signal` is handed to the request handler.
   */
  newAbortController(): { signal: AbortSignal; abort(reason?: unknown): void };
  /**
   * Called for every invalid message received. The peer only reports: it
   * keeps running and sends nothing back. What the embedder then does (stop
   * the other side, ignore the message) is not specified.
   *
   * The `detail` texts are `invalid JSON-RPC message`, `error response without
   * an id`, `invalid result for <method>`, `invalid $/cancelRequest`,
   * `notification not accepted: <method>` and `invalid notification:
   * <method>`.
   *
   * @param detail - A short description of the fault.
   */
  onProtocolError?(detail: string): void;
}

interface Pending {
  method: RequestMethod;
  resolve(value: unknown): void;
  reject(error: Error): void;
  cleanup(): void;
}

/**
 * The reference implementation of one end of the JSON-RPC channel, the same
 * class on both sides: the host and the connector.
 *
 * It correlates requests and responses, validates every message it receives
 * against the protocol schemas ({@link REQUEST_SCHEMAS},
 * {@link NOTIFICATION_SCHEMAS}), validates the params of the requests it sends
 * and the results of its handlers, handles cancellation and closes cleanly.
 * It does not validate the notifications it sends.
 *
 * It has no transport, no framing and no timer: a call can stay pending for
 * ever, until the caller aborts its `signal` or the embedder calls
 * {@link RpcPeer.close}. It knows no session state (it does not require
 * `initialize` first, nor refuse messages after `shutdown`), does not
 * negotiate versions, and sets no limit on the requests in flight.
 */
export class RpcPeer {
  private nextId = 1;
  private readonly pending = new Map<RpcId, Pending>();
  private readonly serving = new Map<RpcId, { abort(reason?: unknown): void }>();
  private readonly requestHandlers = new Map<string, RequestHandler<RequestMethod>>();
  private readonly notificationHandlers = new Map<
    string,
    NotificationHandler<NotificationMethod>
  >();
  private closed: string | null = null;

  /**
   * @param options - The channel, the methods this peer accepts, the abort
   *   controller factory and the protocol error callback.
   */
  constructor(private readonly options: RpcPeerOptions) {}

  /** `true` once {@link RpcPeer.close} has been called. */
  get isClosed(): boolean {
    return this.closed !== null;
  }

  /**
   * Registers the handler of a request method. A second call for the same
   * method replaces the first. A handler for a method that is not in
   * `accepts.requests` is never called. Until a handler is registered, a
   * request for an accepted method is answered with `METHOD_NOT_FOUND`.
   *
   * @param method - The request method.
   * @param handler - Its handler.
   */
  handle<M extends RequestMethod>(method: M, handler: RequestHandler<M>): void {
    this.requestHandlers.set(method, handler as unknown as RequestHandler<RequestMethod>);
  }

  /**
   * Registers the handler of a notification method. A second call for the
   * same method replaces the first. A handler registered for
   * `$/cancelRequest` is never called: the peer handles it itself. An
   * accepted notification with no handler is dropped.
   *
   * @param method - The notification method.
   * @param handler - Its handler.
   */
  on<M extends NotificationMethod>(method: M, handler: NotificationHandler<M>): void {
    this.notificationHandlers.set(
      method,
      handler as unknown as NotificationHandler<NotificationMethod>,
    );
  }

  /**
   * Calls `method`. `onId` receives the call's identifier before sending: the
   * notifications that cite it (`ai.delta`, `$/progress`) are tied to it.
   *
   * The steps, in order:
   *
   * 1. if the peer is closed, the call is rejected; nothing is sent;
   * 2. `params` is checked against the method's params schema; if it does not
   *    match, the call is rejected; nothing is sent;
   * 3. if `signal` is already aborted, the call is rejected; nothing is sent;
   * 4. the peer takes the next id: integers that start at 1 and grow by one,
   *    never reused; steps 1 to 3 do not use one;
   * 5. `onId(id)` is called;
   * 6. the request is sent with the parsed params (unknown members removed;
   *    `undefined` params leave out the `params` member).
   *
   * Aborting `signal` after sending removes the pending call, sends
   * `$/cancelRequest { id }` and rejects the call at once; a later response to
   * that id is ignored. `$/cancelRequest` is sent whatever the side, although
   * {@link CORE_NOTIFICATIONS} lists it from the host to the connector only: a
   * host that accepts only {@link PLUGIN_NOTIFICATIONS} reports it as a
   * protocol error. The peer does not check that the other side accepts
   * `method`, and sets no deadline.
   *
   * @param method - The request method.
   * @param params - Its params, checked against the method's params schema.
   * @param signal - Aborts the call.
   * @param onId - Receives the request id before the request is sent.
   * @returns The result, validated against the method's result schema (unknown
   *   members removed).
   * @throws {@link RpcCallError} The promise rejects with:
   *   - `INTERNAL_ERROR`, message the close reason, when the peer is closed
   *     before or during the call;
   *   - `INVALID_PARAMS` (`invalid params for <method>`) when `params` does not
   *     match;
   *   - `REQUEST_CANCELLED` (`cancelled`) when `signal` is aborted, before or
   *     after sending;
   *   - `INTERNAL_ERROR` (`channel closed`) when `send` throws;
   *   - `INVALID_REQUEST` (`invalid result for <method>`) when the received
   *     result does not match its schema, which is also reported as a
   *     protocol error;
   *   - the `code`, `message` and `data` of a failure response from the other
   *     side, `data` not validated.
   */
  request<M extends RequestMethod>(
    method: M,
    params: ParamsOf<M>,
    signal?: AbortSignal,
    onId?: (id: RpcId) => void,
  ): Promise<ResultOf<M>> {
    if (this.closed !== null) {
      return Promise.reject(
        new RpcCallError({ code: RPC_ERRORS.INTERNAL_ERROR, message: this.closed }),
      );
    }
    const check = REQUEST_SCHEMAS[method].params.safeParse(params);
    if (!check.success) {
      return Promise.reject(
        new RpcCallError({
          code: RPC_ERRORS.INVALID_PARAMS,
          message: `invalid params for ${method}`,
        }),
      );
    }
    if (signal?.aborted) {
      return Promise.reject(
        new RpcCallError({ code: RPC_ERRORS.REQUEST_CANCELLED, message: 'cancelled' }),
      );
    }
    const id = this.nextId++;
    return new Promise<ResultOf<M>>((resolve, reject) => {
      const onAbort = () => {
        if (!this.pending.has(id)) return;
        this.pending.delete(id);
        this.trySend(rpcNotification('$/cancelRequest', { id }));
        reject(new RpcCallError({ code: RPC_ERRORS.REQUEST_CANCELLED, message: 'cancelled' }));
      };
      signal?.addEventListener('abort', onAbort, { once: true });
      this.pending.set(id, {
        method,
        resolve: resolve as (value: unknown) => void,
        reject,
        cleanup: () => signal?.removeEventListener('abort', onAbort),
      });
      onId?.(id);
      const sent = this.trySend(rpcRequest(id, method, check.data));
      if (!sent) {
        this.pending.delete(id);
        signal?.removeEventListener('abort', onAbort);
        reject(new RpcCallError({ code: RPC_ERRORS.INTERNAL_ERROR, message: 'channel closed' }));
      }
    });
  }

  /**
   * Sends a notification at once. It does NOT validate `params` and does not
   * check the direction: the receiver validates them. After
   * {@link RpcPeer.close}, it does nothing. An error thrown by `send` is
   * ignored.
   *
   * @param method - The notification method.
   * @param params - Its params, sent as given.
   */
  notify<M extends NotificationMethod>(method: M, params: NotificationParamsOf<M>): void {
    if (this.closed !== null) return;
    this.trySend(rpcNotification(method, params));
  }

  /**
   * Hands over a message received from the channel.
   *
   * After {@link RpcPeer.close}, every message is ignored. Otherwise the
   * envelope is classified ({@link classifyRpcMessage}); an invalid one is a
   * protocol error, with no response. Then:
   *
   * - a response settles the pending call with the same id (compared by type
   *   and value). A response whose id matches no pending call, such as a late
   *   response to a cancelled call, is ignored; a failure with a `null` id is
   *   a protocol error. A success has its result checked against the result
   *   schema of the pending call's method.
   * - a notification: `$/cancelRequest`, if accepted, is handled by the peer
   *   itself and aborts the request being served under that id (an unknown id
   *   is ignored); a notification outside `accepts.notifications`, or whose
   *   params do not match its schema, is a protocol error; otherwise the
   *   registered handler, if any, is called with the parsed params.
   * - a request is served: `METHOD_NOT_FOUND` if the method is not in
   *   `accepts.requests` or has no handler, `INVALID_PARAMS` if the params do
   *   not match; otherwise the handler is called with the parsed params, its
   *   signal and the id. Its result (`undefined` becomes `null`) is sent if it
   *   matches the result schema, `INTERNAL_ERROR` otherwise. If it throws:
   *   `REQUEST_CANCELLED` when its signal is aborted, whatever the error; the
   *   `code`, `message` and `data` of an {@link RpcCallError}, unchanged; or
   *   `INTERNAL_ERROR` with the error's message (or the thrown value turned
   *   into a string) cut to its first 4,096 UTF-16 code units, hence at most
   *   4,096 characters. Nothing is sent if the peer was
   *   closed in the meantime. A handler that returns a value after its signal
   *   was aborted still has that value sent as a normal response.
   *
   * Requests being served are kept by id: a request that reuses the id of one
   * still being served replaces it in that table, so `$/cancelRequest` then
   * reaches only the latest one, and the first one to complete removes the
   * entry.
   *
   * @param raw - A decoded value, not text.
   */
  receive(raw: unknown): void {
    if (this.closed !== null) return;
    const message = classifyRpcMessage(raw);
    if (!message) {
      this.protocolError('invalid JSON-RPC message');
      return;
    }
    switch (message.kind) {
      case 'success':
      case 'failure':
        this.settle(message);
        return;
      case 'notification':
        this.dispatchNotification(message.message.method, message.message.params);
        return;
      case 'request':
        void this.serve(message.message.id, message.message.method, message.message.params);
        return;
    }
  }

  /**
   * Closes the peer: pending calls are rejected, requests being served are aborted.
   *
   * A second call does nothing. Every pending call is rejected with
   * `INTERNAL_ERROR`, whose message is `reason`, and the signal of every
   * request being served is aborted with `reason`. It sends nothing and does
   * not close the channel. Afterwards, {@link RpcPeer.request} rejects at once,
   * {@link RpcPeer.notify} and {@link RpcPeer.receive} do nothing, and a
   * handler that completes later sends no response.
   *
   * @param reason - The close reason, used as the message of the rejections.
   */
  close(reason: string): void {
    if (this.closed !== null) return;
    this.closed = reason;
    for (const [, pending] of this.pending) {
      pending.cleanup();
      pending.reject(new RpcCallError({ code: RPC_ERRORS.INTERNAL_ERROR, message: reason }));
    }
    this.pending.clear();
    for (const [, controller] of this.serving) controller.abort(reason);
    this.serving.clear();
  }

  private trySend(message: unknown): boolean {
    try {
      this.options.send(message);
      return true;
    } catch {
      return false;
    }
  }

  private protocolError(detail: string): void {
    this.options.onProtocolError?.(detail);
  }

  private settle(
    message: Extract<ReturnType<typeof classifyRpcMessage>, { kind: 'success' | 'failure' }>,
  ): void {
    const id = message.message.id;
    if (id === null) {
      this.protocolError('error response without an id');
      return;
    }
    const pending = this.pending.get(id);
    if (!pending) return; // late response to a cancelled call: ignored
    this.pending.delete(id);
    pending.cleanup();
    if (message.kind === 'failure') {
      pending.reject(new RpcCallError(message.message.error));
      return;
    }
    const result = REQUEST_SCHEMAS[pending.method].result.safeParse(message.message.result);
    if (!result.success) {
      this.protocolError(`invalid result for ${pending.method}`);
      pending.reject(
        new RpcCallError({
          code: RPC_ERRORS.INVALID_REQUEST,
          message: `invalid result for ${pending.method}`,
        }),
      );
      return;
    }
    pending.resolve(result.data);
  }

  private dispatchNotification(method: string, params: unknown): void {
    if (
      method === '$/cancelRequest' &&
      this.options.accepts.notifications.includes('$/cancelRequest')
    ) {
      const parsed = NOTIFICATION_SCHEMAS['$/cancelRequest'].safeParse(params);
      if (!parsed.success) return this.protocolError('invalid $/cancelRequest');
      this.serving.get(parsed.data.id)?.abort('cancelled');
      return;
    }
    if (!(this.options.accepts.notifications as readonly string[]).includes(method)) {
      this.protocolError(`notification not accepted: ${method}`);
      return;
    }
    const schema = NOTIFICATION_SCHEMAS[method as NotificationMethod];
    const parsed = schema.safeParse(params);
    if (!parsed.success) {
      this.protocolError(`invalid notification: ${method}`);
      return;
    }
    this.notificationHandlers.get(method)?.(parsed.data as never);
  }

  private async serve(id: RpcId, method: string, params: unknown): Promise<void> {
    if (!(this.options.accepts.requests as readonly string[]).includes(method)) {
      this.trySend(
        rpcFailure(id, { code: RPC_ERRORS.METHOD_NOT_FOUND, message: `unknown method: ${method}` }),
      );
      return;
    }
    const handler = this.requestHandlers.get(method);
    if (!handler) {
      this.trySend(
        rpcFailure(id, {
          code: RPC_ERRORS.METHOD_NOT_FOUND,
          message: `method not served: ${method}`,
        }),
      );
      return;
    }
    const pair = REQUEST_SCHEMAS[method as RequestMethod];
    const parsed = pair.params.safeParse(params);
    if (!parsed.success) {
      this.trySend(
        rpcFailure(id, {
          code: RPC_ERRORS.INVALID_PARAMS,
          message: `invalid params for ${method}`,
        }),
      );
      return;
    }
    const controller = this.options.newAbortController();
    this.serving.set(id, controller);
    try {
      const result = await handler(parsed.data as never, { signal: controller.signal, id });
      if (this.closed !== null) return;
      const checked = pair.result.safeParse(result ?? null);
      if (!checked.success) {
        this.trySend(
          rpcFailure(id, {
            code: RPC_ERRORS.INTERNAL_ERROR,
            message: `result out of contract for ${method}`,
          }),
        );
        return;
      }
      this.trySend(rpcSuccess(id, checked.data));
    } catch (error) {
      if (this.closed !== null) return;
      if (controller.signal.aborted) {
        this.trySend(rpcFailure(id, { code: RPC_ERRORS.REQUEST_CANCELLED, message: 'cancelled' }));
        return;
      }
      if (error instanceof RpcCallError) {
        this.trySend(
          rpcFailure(id, { code: error.code, message: error.message, data: error.data }),
        );
        return;
      }
      const message = error instanceof Error ? error.message : String(error);
      this.trySend(
        rpcFailure(id, { code: RPC_ERRORS.INTERNAL_ERROR, message: message.slice(0, 4_096) }),
      );
    } finally {
      this.serving.delete(id);
    }
  }
}
