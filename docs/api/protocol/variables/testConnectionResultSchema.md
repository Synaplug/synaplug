[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / testConnectionResultSchema

# Variable: testConnectionResultSchema

> `const` **testConnectionResultSchema**: `ZodObject`\<\{ `detail`: `ZodOptional`\<`ZodString`\>; `modelCount`: `ZodOptional`\<`ZodNumber`\>; `state`: `ZodEnum`\<\{ `auth`: `"auth"`; `incompatible`: `"incompatible"`; `ok`: `"ok"`; `unreachable`: `"unreachable"`; \}\>; \}, `$strip`\>

The result of `ai.testConnection`.
