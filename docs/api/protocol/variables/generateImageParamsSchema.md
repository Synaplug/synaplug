[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / generateImageParamsSchema

# Variable: generateImageParamsSchema

> `const` **generateImageParamsSchema**: `ZodObject`\<\{ `background`: `ZodOptional`\<`ZodString`\>; `connectionId`: `ZodString`; `model`: `ZodString`; `n`: `ZodNumber`; `outputFormat`: `ZodOptional`\<`ZodString`\>; `prompt`: `ZodString`; `quality`: `ZodOptional`\<`ZodString`\>; `references`: `ZodOptional`\<`ZodArray`\<`ZodCustom`\<`Uint8Array`\<`ArrayBufferLike`\>, `Uint8Array`\<`ArrayBufferLike`\>\>\>\>; `seed`: `ZodOptional`\<`ZodNumber`\>; `size`: `ZodString`; \}, `$strip`\>

The params of `ai.generateImage`, sent by the host to the connector:
generates `n` images from a prompt. The host calls it only on a connector
that declares the `image-generation` feature; a connector without the method
answers `METHOD_NOT_FOUND`. The result is a [GenerateImageResult](../type-aliases/GenerateImageResult.md).

The schema does not tie the params to the model's capability (listed sizes,
`maxImagesPerCall`, `maxReferenceImages`, transparency). A provider failure
is a `PROVIDER_ERROR`; a moderation refusal has no class of its own: the
connector returns `kind: 'INVALID_REQUEST'` with
`providerCode: 'content_policy_violation'`, which the host is expected to
classify as a policy refusal, with no retry.
