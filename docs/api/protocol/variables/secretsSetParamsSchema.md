[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / secretsSetParamsSchema

# Variable: secretsSetParamsSchema

> `const` **secretsSetParamsSchema**: `ZodObject`\<\{ `connectionId`: `ZodString`; `field`: `ZodString`; `value`: `ZodNullable`\<`ZodString`\>; \}, `$strip`\>

The params of `host.secrets.set` (result `null`): writes the value of one
secret field of one connection.
