[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / testConnectionParamsSchema

# Variable: testConnectionParamsSchema

> `const` **testConnectionParamsSchema**: `ZodObject`\<\{ `connectionId`: `ZodString`; `draft`: `ZodOptional`\<`ZodObject`\<\{ `name`: `ZodString`; `secrets`: `ZodRecord`\<`ZodString`, `ZodNullable`\<`ZodString`\>\>; `settings`: `ZodRecord`\<`ZodString`, `ZodUnion`\<readonly \[`ZodString`, `ZodNumber`, `ZodBoolean`\]\>\>; \}, `$strip`\>\>; \}, `$strip`\>

The params of `ai.testConnection`: check that a connection works, saved or as entered.
