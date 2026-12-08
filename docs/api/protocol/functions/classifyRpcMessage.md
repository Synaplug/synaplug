[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / classifyRpcMessage

# Function: classifyRpcMessage()

> **classifyRpcMessage**(`raw`): [`RpcMessage`](../type-aliases/RpcMessage.md) \| `null`

Classifies a received message. `null`: it is not a valid JSON-RPC 2.0
message (the host then treats the connector as faulty). Only objects are
accepted: arrays, and therefore JSON-RPC batches, are rejected.

The steps, in order:

1. a value that is not an object, is `null`, or is an array is invalid;
2. an object with a `method` member is a request if it also has an `id`
   member (checked against [rpcRequestSchema](../variables/rpcRequestSchema.md)), otherwise a
   notification (checked against [rpcNotificationSchema](../variables/rpcNotificationSchema.md));
3. otherwise, an object with an `error` member is a failure response
   (checked against [rpcFailureSchema](../variables/rpcFailureSchema.md));
4. otherwise, an object with a `result` member is a success response
   (checked against [rpcSuccessSchema](../variables/rpcSuccessSchema.md));
5. otherwise, the value is invalid.

If the check of step 2, 3 or 4 fails, the result is `null`: the classifier
never tries another kind. A message with both `method` and `result` is
classified as a request; one with both `error` and `result` as a failure; a
request whose `id` is `null` is invalid. Only the envelope is checked.

## Parameters

### raw

`unknown`

A decoded value received from the channel (not text).

## Returns

[`RpcMessage`](../type-aliases/RpcMessage.md) \| `null`

The kind of the message and its parsed envelope, or `null` when
  the value is not a valid message.
