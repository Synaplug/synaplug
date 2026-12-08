[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / rpcRequestSchema

# Variable: rpcRequestSchema

> `const` **rpcRequestSchema**: `ZodObject`\<\{ `id`: `ZodUnion`\<readonly \[`ZodNumber`, `ZodString`\]\>; `jsonrpc`: `ZodLiteral`\<`"2.0"`\>; `method`: `ZodString`; `params`: `ZodOptional`\<`ZodUnknown`\>; \}, `$strip`\>

A request: a call that expects a response.

Not strict: members other than those listed are accepted and dropped when
the message is parsed.
