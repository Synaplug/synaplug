[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / probeModelParamsSchema

# Variable: probeModelParamsSchema

> `const` **probeModelParamsSchema**: `ZodObject`\<\{ `connectionId`: `ZodString`; `model`: `ZodString`; \}, `$strip`\>

The params of `ai.probeModel`: run real checks on one model and report what
they observed. `connectionId` is the connection and `model` the model to
probe, each 1 to 256 characters (`PROTOCOL_LIMITS.idChars`). Which calls a
probe makes, and whether they cost money, are not specified.
