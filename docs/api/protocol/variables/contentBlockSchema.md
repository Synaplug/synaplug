[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / contentBlockSchema

# Variable: contentBlockSchema

> `const` **contentBlockSchema**: `ZodDiscriminatedUnion`\<\[`ZodObject`\<\{ `cache_control`: `ZodOptional`\<`ZodObject`\<\{ `type`: `ZodLiteral`\<`"ephemeral"`\>; \}, `$strip`\>\>; `text`: `ZodString`; `type`: `ZodLiteral`\<`"text"`\>; \}, `$strip`\>, `ZodObject`\<\{ `cache_control`: `ZodOptional`\<`ZodObject`\<\{ `type`: `ZodLiteral`\<`"ephemeral"`\>; \}, `$strip`\>\>; `source`: `ZodObject`\<\{ `data`: `ZodString`; `mediaType`: `ZodEnum`\<\{ `image/gif`: `"image/gif"`; `image/jpeg`: `"image/jpeg"`; `image/png`: `"image/png"`; `image/webp`: `"image/webp"`; \}\>; `type`: `ZodLiteral`\<`"base64"`\>; \}, `$strip`\>; `type`: `ZodLiteral`\<`"image"`\>; \}, `$strip`\>, `ZodObject`\<\{ `cache_control`: `ZodOptional`\<`ZodObject`\<\{ `type`: `ZodLiteral`\<`"ephemeral"`\>; \}, `$strip`\>\>; `id`: `ZodString`; `input`: `ZodRecord`\<`ZodString`, `ZodUnknown`\>; `name`: `ZodString`; `type`: `ZodLiteral`\<`"tool_use"`\>; \}, `$strip`\>, `ZodObject`\<\{ `cache_control`: `ZodOptional`\<`ZodObject`\<\{ `type`: `ZodLiteral`\<`"ephemeral"`\>; \}, `$strip`\>\>; `content`: `ZodString`; `is_error`: `ZodOptional`\<`ZodBoolean`\>; `tool_use_id`: `ZodString`; `type`: `ZodLiteral`\<`"tool_result"`\>; \}, `$strip`\>, `ZodObject`\<\{ `cache_control`: `ZodOptional`\<`ZodObject`\<\{ `type`: `ZodLiteral`\<`"ephemeral"`\>; \}, `$strip`\>\>; `data`: `ZodString`; `provider`: `ZodString`; `type`: `ZodLiteral`\<`"provider_state"`\>; \}, `$strip`\>\], `"type"`\>

A content block of a chat message or of an `ai.chat` result: a union
discriminated by `type` (`text`, `image`, `tool_use`, `tool_result`,
`provider_state`). Every block accepts an optional `cache_control`,
`{ "type": "ephemeral" }`; what it asks of the connector is not specified.
