[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / progressParamsSchema

# Variable: progressParamsSchema

> `const` **progressParamsSchema**: `ZodObject`\<\{ `fraction`: `ZodOptional`\<`ZodNumber`\>; `id`: `ZodUnion`\<readonly \[`ZodNumber`, `ZodString`\]\>; `message`: `ZodOptional`\<`ZodString`\>; \}, `$strip`\>

The params of `$/progress`, a notification from the connector to the host
about a host request in progress. Which requests may report progress, and
whether `fraction` must grow, are not specified.
