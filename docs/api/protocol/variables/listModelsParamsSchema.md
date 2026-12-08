[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / listModelsParamsSchema

# Variable: listModelsParamsSchema

> `const` **listModelsParamsSchema**: `ZodObject`\<\{ `connectionId`: `ZodString`; \}, `$strip`\>

The params of `ai.listModels`: list the models a connection offers.
`connectionId` is the connection to list, 1 to 256 characters
(`PROTOCOL_LIMITS.idChars`).
