[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / generateImageResultSchema

# Variable: generateImageResultSchema

> `const` **generateImageResultSchema**: `ZodObject`\<\{ `images`: `ZodArray`\<`ZodObject`\<\{ `data`: `ZodCustom`\<`Uint8Array`\<`ArrayBufferLike`\>, `Uint8Array`\<`ArrayBufferLike`\>\>; `mediaType`: `ZodString`; \}, `$strip`\>\>; `revisedPrompt`: `ZodOptional`\<`ZodString`\>; `usage`: `ZodObject`\<\{ `images`: `ZodNumber`; `priceUsd`: `ZodOptional`\<`ZodNumber`\>; \}, `$strip`\>; \}, `$strip`\>

The result of `ai.generateImage` and `ai.editImage`.
