[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / connectionsChangedParamsSchema

# Variable: connectionsChangedParamsSchema

> `const` **connectionsChangedParamsSchema**: `ZodObject`\<\{ `connections`: `ZodArray`\<`ZodObject`\<\{ `id`: `ZodString`; `name`: `ZodString`; `secretsSet`: `ZodArray`\<`ZodString`\>; `settings`: `ZodRecord`\<`ZodString`, `ZodUnion`\<readonly \[`ZodString`, `ZodNumber`, `ZodBoolean`\]\>\>; \}, `$strip`\>\>; \}, `$strip`\>

The params of `connections.changed`, a notification from the host to the
connector. Whether `connections` is the complete current list or only the
changed connections, and which events trigger it, are not specified.
