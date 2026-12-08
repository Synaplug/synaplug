# Reference peer

`RpcPeer` is the reference implementation of one end of the JSON-RPC
channel. The same class serves on both sides: the host and the connector.
It correlates requests and responses, validates every message it receives
against the protocol schemas, handles cancellation and closes cleanly. It
has no transport, no framing and no timers. This page describes what it
does, so that another implementation can behave the same way.

Source: [`rpcPeer.ts`](../../packages/protocol/src/rpcPeer.ts),
[`jsonRpc.ts`](../../packages/protocol/src/jsonRpc.ts),
[`protocol.ts`](../../packages/protocol/src/protocol.ts).
Tests: [`test/rpcPeer.test.ts`](../../packages/protocol/test/rpcPeer.test.ts).

Related pages: [JSON-RPC envelope](json-rpc.md), [Transport](transport.md).

The code names the host **core** and the connector **plugin**
(`CORE_REQUESTS`, `PLUGIN_REQUESTS`…). The prose says "host" and
"connector".

## Status of this page

The wire rules are those of [JSON-RPC envelope](json-rpc.md). This page
describes one implementation of them. Where the reference peer enforces a
rule (a schema check, a refusal), the rule binds every peer, because a
reference peer on the other side applies it. Behaviors that only concern the
local API (promises, callbacks) are informative.

## Construction

```ts
new RpcPeer(options: RpcPeerOptions)
```

`RpcPeerOptions`:

| Option                    | Type                                                                                   | Required | Description                                                                                                                                                            |
| ------------------------- | -------------------------------------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `send(message)`           | `(message: unknown) => void`                                                           | yes      | Hands one outgoing message to the channel. The message is a plain object; encoding it is the channel's job. If `send` throws, the peer treats the message as not sent. |
| `accepts`                 | `{ requests: readonly RequestMethod[]; notifications: readonly NotificationMethod[] }` | yes      | The methods this peer is allowed to **receive**.                                                                                                                       |
| `newAbortController()`    | `() => { signal: AbortSignal; abort(reason?: unknown): void }`                         | yes      | Creates the abort controller of each request being served. The embedder supplies it, so the module uses no environment API of its own.                                 |
| `onProtocolError(detail)` | `(detail: string) => void`                                                             | no       | Called for every invalid message received. See [Protocol errors](#protocol-errors).                                                                                    |

Each side configures `accepts` with the lists of the other side:

| Side      | `accepts.requests` | `accepts.notifications` |
| --------- | ------------------ | ----------------------- |
| host      | `PLUGIN_REQUESTS`  | `PLUGIN_NOTIFICATIONS`  |
| connector | `CORE_REQUESTS`    | `CORE_NOTIFICATIONS`    |

The peer is symmetric: nothing else in it depends on the side.

## API

| Member                                    | Description                                                                                                                                                                |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `handle(method, handler)`                 | Registers the handler of a request method. A second call for the same method replaces the first. A handler for a method that is not in `accepts.requests` is never called. |
| `on(method, handler)`                     | Registers the handler of a notification method. A second call replaces the first.                                                                                          |
| `request(method, params, signal?, onId?)` | Sends a request. Returns a promise of the validated result.                                                                                                                |
| `notify(method, params)`                  | Sends a notification.                                                                                                                                                      |
| `receive(raw)`                            | Hands one message received from the channel to the peer. `raw` is a decoded value, not text.                                                                               |
| `close(reason)`                           | Closes the peer.                                                                                                                                                           |
| `isClosed`                                | `true` once `close` has been called.                                                                                                                                       |

Handler types: `handle` takes a `RequestHandler<M>`, which returns the result
of the method or a promise of it; `on` takes a `NotificationHandler<M>`,
which returns nothing.

```ts
type RequestHandler<M extends RequestMethod> = (
  params: ParamsOf<M>,
  context: { signal: AbortSignal; id: RpcId },
) => Promise<ResultOf<M>> | ResultOf<M>;

type NotificationHandler<M extends NotificationMethod> = (params: NotificationParamsOf<M>) => void;
```

A request handler receives the parsed `params`, the `signal` of the
request (aborted by `$/cancelRequest` or by `close`), and the request `id`.
Notifications that refer to the request, such as `ai.delta` and
`$/progress`, carry that `id`.

## Outgoing requests

`request(method, params, signal?, onId?)` goes through these steps in order:

1. If the peer is closed, the promise rejects with `INTERNAL_ERROR`, whose
   message is the close reason. Nothing is sent.
2. `params` is checked against `REQUEST_SCHEMAS[method].params`. If it does
   not match, the promise rejects with `INVALID_PARAMS`. Nothing is sent.
3. If `signal` is already aborted, the promise rejects with
   `REQUEST_CANCELLED`. Nothing is sent.
4. The peer takes the next id. Ids are integers that start at 1 and grow by
   one; steps 1 to 3 do not use one.
5. `onId(id)` is called, before the request is sent. The caller uses it to
   route the notifications that will cite this id.
6. The request is sent with the **parsed** params: unknown members are
   removed, and `undefined` params leave out the `params` member.
7. If `send` throws, the promise rejects with `INTERNAL_ERROR`. The id is
   not reused.

If `onId` throws, the promise rejects with the thrown value (not an
`RpcCallError`) and the request is not sent; the id is used up. The pending
entry is not removed, so a later abort of `signal` still sends
`$/cancelRequest` for that id.

The peer does not check that the other side accepts `method`. The other
side refuses a method it does not accept.

## Responses

Pending calls are kept by id. Ids are compared by type and value: a response
with `"id": "1"` does not settle the call with id `1`.

When a response arrives:

- with an id that matches no pending call, it is ignored without a protocol
  error. This covers a late response to a cancelled call.
- a failure with `"id": null` is a protocol error
  (`error response without an id`). No pending call is settled.
- a failure rejects the call with an `RpcCallError` that carries the `code`,
  `message` and `data` of the error object. `data` is not validated.
- a success has its `result` checked against the result schema of the
  pending call's method. If it matches, the call resolves with the parsed
  result (unknown members removed). If not, the peer reports a protocol
  error and rejects the call with `INVALID_REQUEST`.

A call can stay pending for ever: the peer sets no deadline. The caller ends
the wait with its `signal`, or the embedder calls `close`.

## Incoming requests

When a request arrives, the peer goes through these steps in order. Each
refusal is sent as a failure response with the id of the request.

1. If `method` is not in `accepts.requests`: `METHOD_NOT_FOUND`.
2. If no handler is registered for it: `METHOD_NOT_FOUND`.
3. If `params` does not match the method's schema: `INVALID_PARAMS`.
4. The peer creates an abort controller, records it under the request id,
   and calls the handler with the parsed params, the signal and the id.
5. When the handler returns or resolves:
   - if the peer has been closed in the meantime, nothing is sent;
   - the value (`undefined` becomes `null`) is checked against the result
     schema; if it does not match, the response is `INTERNAL_ERROR`;
   - otherwise the response is a success with the parsed result.
6. When the handler throws or rejects:
   - if the peer has been closed in the meantime, nothing is sent;
   - if the request's signal is aborted, the response is
     `REQUEST_CANCELLED`, whatever the error;
   - if the error is an `RpcCallError`, the response carries its `code`,
     `message` and `data` unchanged;
   - otherwise the response is `INTERNAL_ERROR`, with the error's message
     (or the thrown value turned into a string) cut to 4,096 characters.
7. The abort controller is removed.

So a serving peer never sends a result that breaks the contract: the check
of step 5 runs on the serving side before the response leaves.

A request whose envelope is invalid (for example a `null` id) never reaches
these steps: it is a protocol error, and no response is sent.

## Notifications

When a notification arrives:

1. `$/cancelRequest` is handled by the peer itself, if it is in
   `accepts.notifications`. Its params are checked (an invalid one is a
   protocol error, `invalid $/cancelRequest`). Then the request being served
   under that id is aborted, with the reason `"cancelled"`. An id that
   matches no request being served is ignored. A handler registered with
   `on('$/cancelRequest', …)` is never called.
2. A notification that is not in `accepts.notifications` is a protocol error
   (`notification not accepted: <method>`).
3. Params that do not match the schema are a protocol error
   (`invalid notification: <method>`).
4. Otherwise the registered handler, if any, is called with the parsed
   params. Without a handler, the notification is dropped.

`notify(method, params)` sends a notification at once. It does **not**
validate `params` and does not check the direction: the receiver validates
them. After `close`, `notify` does nothing. An error thrown by `send` is
ignored.

## Cancellation

On the calling side, aborting the `signal` given to `request`:

1. removes the pending call;
2. sends `$/cancelRequest` with `{ "id": <id> }`;
3. rejects the call at once with `REQUEST_CANCELLED`.

The response that the other side sends later finds no pending call and is
ignored.

On the serving side, `$/cancelRequest` aborts the request's signal. The
handler decides what to do:

- if it then throws or rejects, the response is `REQUEST_CANCELLED`;
- if it returns a value anyway, that value is sent as a normal response
  (checked against the result schema). The caller has already given up and
  ignores it.

Example: the host cancels an `ai.chat` call with id `3`.

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "ai.chat",
  "params": {
    "connectionId": "conn-1",
    "model": "acme-large",
    "request": {
      "systemPrompt": "You are terse.",
      "messages": [{ "role": "user", "content": [{ "type": "text", "text": "Hello" }] }],
      "stream": true
    }
  }
}
```

```json
{ "jsonrpc": "2.0", "method": "$/cancelRequest", "params": { "id": 3 } }
```

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "error": { "code": -32800, "message": "cancelled" }
}
```

## Streaming

A handler streams by sending notifications that carry its request id while
it runs, then returns its result. The reference test uses `ai.delta` for an
`ai.chat` call (id `4`):

```json
{
  "jsonrpc": "2.0",
  "method": "ai.delta",
  "params": { "id": 4, "type": "delta", "text": "hel" }
}
```

```json
{
  "jsonrpc": "2.0",
  "method": "ai.delta",
  "params": { "id": 4, "type": "delta", "text": "lo" }
}
```

```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "result": {
    "content": [{ "type": "text", "text": "hello" }],
    "finishReason": "stop"
  }
}
```

The peer itself does not tie a notification to its request: it hands the
notification to the handler registered with `on`, and the embedder routes
it by `params.id` (see `onId` in [Outgoing requests](#outgoing-requests)).

## Closing

`close(reason)`:

1. marks the peer closed (a second call does nothing);
2. rejects every pending call with `INTERNAL_ERROR`, whose message is
   `reason`;
3. aborts the signal of every request being served, with `reason`.

`close` sends nothing and does not close the channel. After it:

- `request` rejects at once with `INTERNAL_ERROR` and the close reason;
- `notify` does nothing;
- `receive` ignores every message;
- a handler that completes later sends no response.

## Protocol errors

The peer calls `onProtocolError(detail)` when it receives:

| `detail`                              | Cause                                                                                    |
| ------------------------------------- | ---------------------------------------------------------------------------------------- |
| `invalid JSON-RPC message`            | `classifyRpcMessage` returned `null` (see [Classification](json-rpc.md#classification)). |
| `error response without an id`        | A failure response with `"id": null`.                                                    |
| `invalid result for <method>`         | A success whose result does not match the schema. The call is also rejected.             |
| `invalid $/cancelRequest`             | `$/cancelRequest` with invalid params.                                                   |
| `notification not accepted: <method>` | A notification outside `accepts.notifications`.                                          |
| `invalid notification: <method>`      | A notification whose params do not match the schema.                                     |

The peer only reports: it keeps running, and sends nothing back. The
protocol says that an invalid message is a fault of its sender; what the
receiver then does (stop the connector, ignore the message) is up to the
embedder.

> **Unspecified.** The protocol does not say what a receiver must do after a
> protocol error. The informative [Node.js binding](transport.md#nodejs-binding-informative)
> describes what existing hosts and connectors do.

## Errors: `RpcCallError`

`RpcCallError` extends `Error`. Its constructor takes an `RpcError`
(`{ code, message, data? }`). Its `name` is `"RpcCallError"`, and it exposes
`code` and `data` as read-only members.

It is used in both directions:

- `request` rejects with an `RpcCallError` for every failure except an
  exception thrown by `onId`: an error response from the other side, a
  cancellation, a closed peer;
- a handler throws an `RpcCallError` to send a failure with a chosen code
  and `data`, for example a `PROVIDER_ERROR`:

```ts
throw new RpcCallError({
  code: RPC_ERRORS.PROVIDER_ERROR,
  message: 'rate limited',
  data: { kind: 'RATE_LIMIT', retryAfterMs: 2000 },
});
```

The other side receives:

```json
{
  "jsonrpc": "2.0",
  "id": 5,
  "error": {
    "code": -32001,
    "message": "rate limited",
    "data": { "kind": "RATE_LIMIT", "retryAfterMs": 2000 }
  }
}
```

### Messages sent by the peer

These texts are informative: only the code carries meaning (see
[Error object](json-rpc.md#error-object)).

Sent to the other side, in a failure response:

| Code                | Message                                 | When                                                      |
| ------------------- | --------------------------------------- | --------------------------------------------------------- |
| `METHOD_NOT_FOUND`  | `unknown method: <method>`              | The method is not in `accepts.requests`.                  |
| `METHOD_NOT_FOUND`  | `method not served: <method>`           | No handler is registered.                                 |
| `INVALID_PARAMS`    | `invalid params for <method>`           | The params do not match.                                  |
| `INTERNAL_ERROR`    | `result out of contract for <method>`   | The handler's result does not match.                      |
| `INTERNAL_ERROR`    | the error's message, ≤ 4,096 characters | The handler threw something other than an `RpcCallError`. |
| `REQUEST_CANCELLED` | `cancelled`                             | The handler threw after its signal was aborted.           |

Rejections of a local `request` call, never sent on the wire:

| Code                | Message                       | When                                                          |
| ------------------- | ----------------------------- | ------------------------------------------------------------- |
| `INTERNAL_ERROR`    | the close reason              | The peer is closed, or was closed while the call was pending. |
| `INVALID_PARAMS`    | `invalid params for <method>` | The params do not match; nothing was sent.                    |
| `REQUEST_CANCELLED` | `cancelled`                   | The signal was aborted before or after sending.               |
| `INTERNAL_ERROR`    | `channel closed`              | `send` threw.                                                 |
| `INVALID_REQUEST`   | `invalid result for <method>` | The received result does not match.                           |

Example: a connector calls `ai.chat` on the host, which does not accept it.

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "error": { "code": -32601, "message": "unknown method: ai.chat" }
}
```

## What the peer does not do

- **Transport and framing.** It hands objects to `send` and receives
  decoded values in `receive`. Encoding, framing and the channel are outside
  the package (see [Transport](transport.md)).
- **Timers.** No deadline, no heartbeat, no retry. A call's deadline is the
  caller's business, through its `AbortSignal`. `$/ping` is a method like
  any other.
- **Lifecycle.** It does not require `initialize` first, nor refuse
  messages after `shutdown`. It knows no session state.
- **Version negotiation.** It reads neither `protocolVersion` nor the
  families of `initialize`.
- **Outgoing notifications.** It does not validate them.
- **Error data.** It does not validate `data`, `PROVIDER_ERROR` included.
- **Invalid messages.** It sends no `PARSE_ERROR` or `INVALID_REQUEST`
  response.
- **Size of a whole message.** Only the bounds of the schemas apply.
- **Concurrency.** It sets no limit on the requests in flight.

## Known limitations

> **Known limitation.** A relayed error message is not cut. When a handler
> throws an `RpcCallError`, its `message` is sent unchanged. A message longer
> than 4,096 characters breaks `rpcErrorSchema`: the receiving peer reports
> `invalid JSON-RPC message`, and the call on its side stays pending until
> its signal is aborted or the peer is closed. Only errors that are not an
> `RpcCallError` are cut to 4,096 characters.

> **Known limitation.** `$/cancelRequest` is also sent from the connector to
> the host. `$/cancelRequest` is listed only in `CORE_NOTIFICATIONS`, but
> the peer sends it for any cancelled call, a connector's `host.*` request
> included. A host configured with `PLUGIN_NOTIFICATIONS` reports
> `notification not accepted: $/cancelRequest`, and does not abort the
> request it serves.

> **Known limitation.** An unknown notification is treated as a fault. A
> notification outside `accepts.notifications` is a protocol error, not
> ignored. The compatibility rule allows new methods; a new request is safe
> (an older peer answers `METHOD_NOT_FOUND`), but a new notification sent to
> an older peer is reported as a protocol error.

> **Known limitation.** When a received result does not match its schema,
> the local call rejects with `INVALID_REQUEST`, although the fault is in a
> response, not in a request.

> **Known limitation.** An incoming request id that is reused while a
> request with the same id is being served replaces the first entry in the
> table of requests being served. `$/cancelRequest` then reaches only the
> latest request, and when the first one completes it removes the entry, so
> the second can no longer be cancelled.
