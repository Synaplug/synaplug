[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / rpcNotificationSchema

# Variable: rpcNotificationSchema

> `const` **rpcNotificationSchema**: `ZodObject`\<\{ `jsonrpc`: `ZodLiteral`\<`"2.0"`\>; `method`: `ZodString`; `params`: `ZodOptional`\<`ZodUnknown`\>; \}, `$strip`\>

A notification: a message that expects no response. It has no `id` member.

Not strict: members other than those listed are accepted and dropped when
the message is parsed.
