[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / hostLogParamsSchema

# Variable: hostLogParamsSchema

> `const` **hostLogParamsSchema**: `ZodObject`\<\{ `code`: `ZodString`; `fields`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodUnion`\<readonly \[`ZodString`, `ZodNumber`, `ZodBoolean`, `ZodNull`\]\>\>\>; `level`: `ZodEnum`\<\{ `debug`: `"debug"`; `error`: `"error"`; `info`: `"info"`; `warn`: `"warn"`; \}\>; `message`: `ZodOptional`\<`ZodString`\>; \}, `$strip`\>

The params of `host.log`: a structured log line from the connector. What the
host does with it is not specified.
