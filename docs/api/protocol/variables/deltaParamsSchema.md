[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / deltaParamsSchema

# Variable: deltaParamsSchema

> `const` **deltaParamsSchema**: `ZodObject`\<\{ `id`: `ZodUnion`\<readonly \[`ZodNumber`, `ZodString`\]\>; `text`: `ZodString`; `type`: `ZodEnum`\<\{ `delta`: `"delta"`; `thinking`: `"thinking"`; \}\>; \}, `$strip`\>

The params of `ai.delta`, a notification from the connector to the host: a
fragment of the answer to an `ai.chat` request being served. The final
answer still comes as the `ai.chat` result.
