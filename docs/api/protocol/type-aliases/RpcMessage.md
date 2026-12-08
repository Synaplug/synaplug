[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / RpcMessage

# Type Alias: RpcMessage

> **RpcMessage** = \{ `kind`: `"request"`; `message`: [`RpcRequest`](RpcRequest.md); \} \| \{ `kind`: `"notification"`; `message`: [`RpcNotification`](RpcNotification.md); \} \| \{ `kind`: `"success"`; `message`: `z.infer`\<*typeof* [`rpcSuccessSchema`](../variables/rpcSuccessSchema.md)\>; \} \| \{ `kind`: `"failure"`; `message`: `z.infer`\<*typeof* [`rpcFailureSchema`](../variables/rpcFailureSchema.md)\>; \}

A received message, sorted by [classifyRpcMessage](../functions/classifyRpcMessage.md) into one of four
kinds, with its parsed envelope (unknown members dropped). Its `params` or
`result` are not checked yet against the schema of the method.
