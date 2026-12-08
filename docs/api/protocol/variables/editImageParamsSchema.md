[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / editImageParamsSchema

# Variable: editImageParamsSchema

> `const` **editImageParamsSchema**: `ZodObject`\<\{ `background`: `ZodOptional`\<`ZodString`\>; `connectionId`: `ZodString`; `image`: `ZodCustom`\<`Uint8Array`\<`ArrayBufferLike`\>, `Uint8Array`\<`ArrayBufferLike`\>\>; `model`: `ZodString`; `n`: `ZodNumber`; `outputFormat`: `ZodOptional`\<`ZodString`\>; `prompt`: `ZodString`; `quality`: `ZodOptional`\<`ZodString`\>; `references`: `ZodOptional`\<`ZodArray`\<`ZodCustom`\<`Uint8Array`\<`ArrayBufferLike`\>, `Uint8Array`\<`ArrayBufferLike`\>\>\>\>; `seed`: `ZodOptional`\<`ZodNumber`\>; `size`: `ZodString`; \}, `$strip`\>

Same shape, with the image to edit.

The params of `ai.editImage`, sent by the host to the connector: edits a
given image according to a prompt. Every field of
[generateImageParamsSchema](generateImageParamsSchema.md), with the same bounds, plus `image`. The
host calls it only on a connector that declares the `image-edit` feature;
the model must also have `supportsEdit: true`. The result is a
[GenerateImageResult](../type-aliases/GenerateImageResult.md); errors, moderation refusals included, are those
of `ai.generateImage`.
