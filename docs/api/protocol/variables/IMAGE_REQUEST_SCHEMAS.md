[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / IMAGE\_REQUEST\_SCHEMAS

# Variable: IMAGE\_REQUEST\_SCHEMAS

> `const` **IMAGE\_REQUEST\_SCHEMAS**: `object`

Maps each image method of the `ai.chat` family to its params and result
schemas; `REQUEST_SCHEMAS` includes this map. Both methods are requests from
the host to the connector, new in protocol 1.1.

## Type Declaration

#### ai.editImage

> `readonly` **ai.editImage**: `object`

Edits a given image according to a prompt (feature `image-edit`).

#### ai.editImage.params

> `readonly` **params**: `ZodObject`\<\{ `background`: `ZodOptional`\<`ZodString`\>; `connectionId`: `ZodString`; `image`: `ZodCustom`\<`Uint8Array`\<`ArrayBufferLike`\>, `Uint8Array`\<`ArrayBufferLike`\>\>; `model`: `ZodString`; `n`: `ZodNumber`; `outputFormat`: `ZodOptional`\<`ZodString`\>; `prompt`: `ZodString`; `quality`: `ZodOptional`\<`ZodString`\>; `references`: `ZodOptional`\<`ZodArray`\<`ZodCustom`\<`Uint8Array`\<`ArrayBufferLike`\>, `Uint8Array`\<`ArrayBufferLike`\>\>\>\>; `seed`: `ZodOptional`\<`ZodNumber`\>; `size`: `ZodString`; \}, `$strip`\> = `editImageParamsSchema`

#### ai.editImage.result

> `readonly` **result**: `ZodObject`\<\{ `images`: `ZodArray`\<`ZodObject`\<\{ `data`: `ZodCustom`\<`Uint8Array`\<`ArrayBufferLike`\>, `Uint8Array`\<`ArrayBufferLike`\>\>; `mediaType`: `ZodString`; \}, `$strip`\>\>; `revisedPrompt`: `ZodOptional`\<`ZodString`\>; `usage`: `ZodObject`\<\{ `images`: `ZodNumber`; `priceUsd`: `ZodOptional`\<`ZodNumber`\>; \}, `$strip`\>; \}, `$strip`\> = `generateImageResultSchema`

#### ai.generateImage

> `readonly` **ai.generateImage**: `object`

Generates images from a prompt (feature `image-generation`).

#### ai.generateImage.params

> `readonly` **params**: `ZodObject`\<\{ `background`: `ZodOptional`\<`ZodString`\>; `connectionId`: `ZodString`; `model`: `ZodString`; `n`: `ZodNumber`; `outputFormat`: `ZodOptional`\<`ZodString`\>; `prompt`: `ZodString`; `quality`: `ZodOptional`\<`ZodString`\>; `references`: `ZodOptional`\<`ZodArray`\<`ZodCustom`\<`Uint8Array`\<`ArrayBufferLike`\>, `Uint8Array`\<`ArrayBufferLike`\>\>\>\>; `seed`: `ZodOptional`\<`ZodNumber`\>; `size`: `ZodString`; \}, `$strip`\> = `generateImageParamsSchema`

#### ai.generateImage.result

> `readonly` **result**: `ZodObject`\<\{ `images`: `ZodArray`\<`ZodObject`\<\{ `data`: `ZodCustom`\<`Uint8Array`\<`ArrayBufferLike`\>, `Uint8Array`\<`ArrayBufferLike`\>\>; `mediaType`: `ZodString`; \}, `$strip`\>\>; `revisedPrompt`: `ZodOptional`\<`ZodString`\>; `usage`: `ZodObject`\<\{ `images`: `ZodNumber`; `priceUsd`: `ZodOptional`\<`ZodNumber`\>; \}, `$strip`\>; \}, `$strip`\> = `generateImageResultSchema`
