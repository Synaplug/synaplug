[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / rpcFailureSchema

# Variable: rpcFailureSchema

> `const` **rpcFailureSchema**: `ZodObject`\<\{ `error`: `ZodObject`\<\{ `code`: `ZodNumber`; `data`: `ZodOptional`\<`ZodUnknown`\>; `message`: `ZodString`; \}, `$strip`\>; `id`: `ZodNullable`\<`ZodUnion`\<readonly \[`ZodNumber`, `ZodString`\]\>\>; `jsonrpc`: `ZodLiteral`\<`"2.0"`\>; \}, `$strip`\>

A failure response: the response to a request that failed.

Not strict: members other than those listed are accepted and dropped when
the message is parsed.
