/**
 * JSON-RPC 2.0 envelope of the Synaplug v1 protocol.
 *
 * Pure module: imports only `zod` and its sibling files, and uses no
 * environment API (guarded by `test/purity.test.ts`). Usable as is by a
 * connector runtime as well as by a host.
 */

import { z } from 'zod';

/**
 * The value of the `jsonrpc` member of every message: the string `"2.0"`.
 * Every envelope schema of this module requires it as a literal.
 */
export const JSON_RPC_VERSION = '2.0' as const;

/**
 * Error codes: those of JSON-RPC 2.0, plus the protocol's own.
 *
 * Any integer is valid as `error.code` on the wire ({@link rpcErrorSchema});
 * these are the codes the protocol defines. Only `code` (and, for
 * `PROVIDER_ERROR`, `data`) carries meaning: the text of `error.message` is
 * not defined by the protocol.
 *
 * The reference peer ({@link RpcPeer}) sends `METHOD_NOT_FOUND`,
 * `INVALID_PARAMS`, `INTERNAL_ERROR` and `REQUEST_CANCELLED` on its own. It
 * sends `PROVIDER_ERROR`, `HOST_REFUSED` and `NOT_IMPLEMENTED`, like any other
 * code, only when a handler throws an {@link RpcCallError} with that code,
 * including one received from a nested `request` call, which it relays
 * unchanged. It never sends `PARSE_ERROR` or `INVALID_REQUEST` in answer to an
 * invalid message.
 */
export const RPC_ERRORS = {
  /**
   * `-32700`, from JSON-RPC 2.0: the message could not be parsed. The
   * reference peer, which receives already decoded values, never sends it in
   * answer to an invalid message.
   */
  PARSE_ERROR: -32700,
  /**
   * `-32600`, from JSON-RPC 2.0: the message is not a valid request. The
   * reference peer never sends it in answer to an invalid message; it uses it
   * to reject a local call whose received result does not match the method's
   * result schema.
   */
  INVALID_REQUEST: -32600,
  /**
   * `-32601`: the receiver does not serve this method, either because it is
   * not one the receiver accepts or because no handler is registered for it.
   */
  METHOD_NOT_FOUND: -32601,
  /**
   * `-32602`: the `params` do not match the method's schema. The reference
   * peer also uses it to reject, locally and without sending anything, an
   * outgoing request whose params do not match.
   */
  INVALID_PARAMS: -32602,
  /**
   * `-32603`: the receiver failed while serving the request, or its handler
   * returned a result that does not match the method's result schema. The
   * reference peer also uses it to reject a local call when the peer is
   * closed or when `send` throws.
   */
  INTERNAL_ERROR: -32603,
  /**
   * The call was cancelled by `$/cancelRequest` (as in the Language Server Protocol).
   *
   * Code `-32800`. The reference peer also uses it to reject a local call
   * whose `AbortSignal` was aborted.
   */
  REQUEST_CANCELLED: -32800,
  /**
   * The provider refused or failed: `data` carries a `ProviderErrorData`.
   *
   * Code `-32001`. `ProviderErrorData` is defined by
   * {@link providerErrorDataSchema}; this is the only code for which the
   * protocol defines the shape of `data`.
   */
  PROVIDER_ERROR: -32001,
  /**
   * A `host.*` request refused by the host (a secret of another connection, etc.).
   *
   * Code `-32002`. The cases in which a host must refuse are not listed beyond
   * this example, and `data` has no defined shape.
   */
  HOST_REFUSED: -32002,
  /**
   * A method reserved by the protocol but not served yet (e.g. OAuth).
   *
   * Code `-32003`, meant for `host.oauth.authorize`. Nothing in this package
   * emits it.
   */
  NOT_IMPLEMENTED: -32003,
} as const;

/**
 * The `id` of a request and of a response: an integer (any safe integer,
 * negative and zero included, no fractional part) or a string of 1 to 64
 * characters (Unicode code points).
 *
 * `null` is not a valid request `id`; only a failure response may carry it
 * ({@link rpcFailureSchema}). Ids are compared by type and value: the string
 * `"1"` and the integer `1` are different ids. The two directions have
 * separate identifier spaces: each peer allocates the ids of the requests it
 * sends. Whether an id may be reused, or must be unique among the requests in
 * flight, is not specified.
 */
export const rpcIdSchema = z.union([z.number().int(), z.string().min(1).max(64)]);
/** Inferred type of {@link rpcIdSchema}. */
export type RpcId = z.infer<typeof rpcIdSchema>;

/** The `error` member of a failure response. */
export const rpcErrorSchema = z.object({
  /**
   * The error code: any integer is valid on the wire. The protocol defines
   * the codes of {@link RPC_ERRORS}.
   */
  code: z.number().int(),
  /**
   * A short description, at most 4,096 characters (Unicode code points). The
   * protocol does not define its text: a receiver cannot rely on it.
   */
  message: z.string().max(4_096),
  /**
   * Additional information, any value. Its shape is defined only for
   * `PROVIDER_ERROR` (a `ProviderErrorData`); for the other codes it carries
   * no defined meaning. This schema does not check it.
   */
  data: z.unknown().optional(),
});
/** Inferred type of {@link rpcErrorSchema}. */
export type RpcError = z.infer<typeof rpcErrorSchema>;

/**
 * A request: a call that expects a response.
 *
 * Not strict: members other than those listed are accepted and dropped when
 * the message is parsed.
 */
export const rpcRequestSchema = z.object({
  /** Protocol marker: the string `"2.0"` ({@link JSON_RPC_VERSION}). */
  jsonrpc: z.literal(JSON_RPC_VERSION),
  /** Correlates the response with the request ({@link rpcIdSchema}); never `null`. */
  id: rpcIdSchema,
  /** The method name, 1 to 128 characters (Unicode code points). */
  method: z.string().min(1).max(128),
  /**
   * The parameters, any value at this level: they are checked later against
   * the schema of the method. Omitted when the method takes none.
   */
  params: z.unknown().optional(),
});
/** Inferred type of {@link rpcRequestSchema}. */
export type RpcRequest = z.infer<typeof rpcRequestSchema>;

/**
 * A notification: a message that expects no response. It has no `id` member.
 *
 * Not strict: members other than those listed are accepted and dropped when
 * the message is parsed.
 */
export const rpcNotificationSchema = z.object({
  /** Protocol marker: the string `"2.0"` ({@link JSON_RPC_VERSION}). */
  jsonrpc: z.literal(JSON_RPC_VERSION),
  /** The method name, 1 to 128 characters (Unicode code points). */
  method: z.string().min(1).max(128),
  /**
   * The parameters, any value at this level: they are checked later against
   * the schema of the method.
   */
  params: z.unknown().optional(),
});
/** Inferred type of {@link rpcNotificationSchema}. */
export type RpcNotification = z.infer<typeof rpcNotificationSchema>;

/**
 * A success response: the response to a request that succeeded.
 *
 * Not strict: members other than those listed are accepted and dropped when
 * the message is parsed.
 */
export const rpcSuccessSchema = z.object({
  /** Protocol marker: the string `"2.0"` ({@link JSON_RPC_VERSION}). */
  jsonrpc: z.literal(JSON_RPC_VERSION),
  /** The `id` of the request ({@link rpcIdSchema}); never `null` in a success response. */
  id: rpcIdSchema,
  /**
   * The result, any value at this level: it is checked later against the
   * result schema of the method. The member must be present; its value may be
   * `null`.
   */
  result: z.unknown(),
});

/**
 * A failure response: the response to a request that failed.
 *
 * Not strict: members other than those listed are accepted and dropped when
 * the message is parsed.
 */
export const rpcFailureSchema = z.object({
  /** Protocol marker: the string `"2.0"` ({@link JSON_RPC_VERSION}). */
  jsonrpc: z.literal(JSON_RPC_VERSION),
  /**
   * The `id` of the request ({@link rpcIdSchema}), or `null`. The reference
   * peer reports a failure with a `null` id as a protocol error and settles no
   * call with it.
   */
  id: rpcIdSchema.nullable(),
  /** What went wrong ({@link rpcErrorSchema}). */
  error: rpcErrorSchema,
});

/**
 * A received message, sorted by {@link classifyRpcMessage} into one of four
 * kinds, with its parsed envelope (unknown members dropped). Its `params` or
 * `result` are not checked yet against the schema of the method.
 */
export type RpcMessage =
  | { kind: 'request'; message: RpcRequest }
  | { kind: 'notification'; message: RpcNotification }
  | { kind: 'success'; message: z.infer<typeof rpcSuccessSchema> }
  | { kind: 'failure'; message: z.infer<typeof rpcFailureSchema> };

/**
 * Classifies a received message. `null`: it is not a valid JSON-RPC 2.0
 * message (the host then treats the connector as faulty). Only objects are
 * accepted: arrays, and therefore JSON-RPC batches, are rejected.
 *
 * The steps, in order:
 *
 * 1. a value that is not an object, is `null`, or is an array is invalid;
 * 2. an object with a `method` member is a request if it also has an `id`
 *    member (checked against {@link rpcRequestSchema}), otherwise a
 *    notification (checked against {@link rpcNotificationSchema});
 * 3. otherwise, an object with an `error` member is a failure response
 *    (checked against {@link rpcFailureSchema});
 * 4. otherwise, an object with a `result` member is a success response
 *    (checked against {@link rpcSuccessSchema});
 * 5. otherwise, the value is invalid.
 *
 * If the check of step 2, 3 or 4 fails, the result is `null`: the classifier
 * never tries another kind. A message with both `method` and `result` is
 * classified as a request; one with both `error` and `result` as a failure; a
 * request whose `id` is `null` is invalid. Only the envelope is checked.
 *
 * @param raw - A decoded value received from the channel (not text).
 * @returns The kind of the message and its parsed envelope, or `null` when
 *   the value is not a valid message.
 */
export function classifyRpcMessage(raw: unknown): RpcMessage | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null;
  const record = raw as Record<string, unknown>;
  if ('method' in record) {
    if ('id' in record) {
      const parsed = rpcRequestSchema.safeParse(raw);
      return parsed.success ? { kind: 'request', message: parsed.data } : null;
    }
    const parsed = rpcNotificationSchema.safeParse(raw);
    return parsed.success ? { kind: 'notification', message: parsed.data } : null;
  }
  if ('error' in record) {
    const parsed = rpcFailureSchema.safeParse(raw);
    return parsed.success ? { kind: 'failure', message: parsed.data } : null;
  }
  if ('result' in record) {
    const parsed = rpcSuccessSchema.safeParse(raw);
    return parsed.success ? { kind: 'success', message: parsed.data } : null;
  }
  return null;
}

/**
 * Builds a request. Does not validate its arguments.
 *
 * @param id - The request id.
 * @param method - The method name.
 * @param params - The parameters; when `undefined`, the `params` member is
 *   omitted.
 * @returns The request message.
 */
export function rpcRequest(id: RpcId, method: string, params?: unknown): RpcRequest {
  return params === undefined
    ? { jsonrpc: JSON_RPC_VERSION, id, method }
    : { jsonrpc: JSON_RPC_VERSION, id, method, params };
}

/**
 * Builds a notification. Does not validate its arguments.
 *
 * @param method - The method name.
 * @param params - The parameters; when `undefined`, the `params` member is
 *   omitted.
 * @returns The notification message, with no `id` member.
 */
export function rpcNotification(method: string, params?: unknown): RpcNotification {
  return params === undefined
    ? { jsonrpc: JSON_RPC_VERSION, method }
    : { jsonrpc: JSON_RPC_VERSION, method, params };
}

/**
 * Builds a success response. Does not validate its arguments.
 *
 * @param id - The id of the request answered.
 * @param result - The result; `undefined` becomes `null`, so that the
 *   `result` member is always present.
 * @returns The success response message.
 */
export function rpcSuccess(id: RpcId, result: unknown) {
  return { jsonrpc: JSON_RPC_VERSION, id, result: result === undefined ? null : result };
}

/**
 * Builds a failure response. Does not validate its arguments: in particular,
 * it does not cut an `error.message` longer than the 4,096 characters that
 * {@link rpcErrorSchema} allows.
 *
 * @param id - The id of the request answered, or `null`.
 * @param error - The error object.
 * @returns The failure response message.
 */
export function rpcFailure(id: RpcId | null, error: RpcError) {
  return { jsonrpc: JSON_RPC_VERSION, id, error };
}
