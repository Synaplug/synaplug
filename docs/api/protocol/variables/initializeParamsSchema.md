[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / initializeParamsSchema

# Variable: initializeParamsSchema

> `const` **initializeParamsSchema**: `ZodObject`\<\{ `connections`: `ZodArray`\<`ZodObject`\<\{ `id`: `ZodString`; `name`: `ZodString`; `secretsSet`: `ZodArray`\<`ZodString`\>; `settings`: `ZodRecord`\<`ZodString`, `ZodUnion`\<readonly \[`ZodString`, `ZodNumber`, `ZodBoolean`\]\>\>; \}, `$strip`\>\>; `families`: `ZodArray`\<`ZodString`\>; `locale`: `ZodString`; `product`: `ZodObject`\<\{ `api`: `ZodString`; `id`: `ZodString`; `version`: `ZodString`; \}, `$strip`\>; `protocol`: `ZodLiteral`\<`1`\>; `protocolVersion`: `ZodOptional`\<`ZodString`\>; `settings`: `ZodRecord`\<`ZodString`, `ZodUnknown`\>; \}, `$strip`\>

The params of `initialize`, the first exchange of a session: the host
introduces itself and hands over the connector's connections.

Nothing in the code states that `initialize` comes first or only once.
