[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / rpcSuccessSchema

# Variable: rpcSuccessSchema

> `const` **rpcSuccessSchema**: `ZodObject`\<\{ `id`: `ZodUnion`\<readonly \[`ZodNumber`, `ZodString`\]\>; `jsonrpc`: `ZodLiteral`\<`"2.0"`\>; `result`: `ZodUnknown`; \}, `$strip`\>

A success response: the response to a request that succeeded.

Not strict: members other than those listed are accepted and dropped when
the message is parsed.
