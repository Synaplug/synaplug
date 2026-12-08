[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / imageGenerationCapabilitySchema

# Variable: imageGenerationCapabilitySchema

> `const` **imageGenerationCapabilitySchema**: `ZodObject`\<\{ `approxLatencySeconds`: `ZodNumber`; `maxImagesPerCall`: `ZodNumber`; `maxReferenceImages`: `ZodOptional`\<`ZodNumber`\>; `outputFormats`: `ZodArray`\<`ZodString`\>; `priceUsd`: `ZodOptional`\<`ZodArray`\<`ZodObject`\<\{ `quality`: `ZodOptional`\<`ZodString`\>; `size`: `ZodString`; `usd`: `ZodNumber`; \}, `$strip`\>\>\>; `qualities`: `ZodArray`\<`ZodString`\>; `sizes`: `ZodArray`\<`ZodString`\>; `supportsEdit`: `ZodBoolean`; `supportsMultipleOutputs`: `ZodBoolean`; `supportsTransparency`: `ZodBoolean`; \}, `$strip`\>

A model's "image generation" capability, in `ModelCapabilities.imageGeneration`.

When the field is absent, the model does not generate images; a model that
produces only images also sets `text: false` in its capabilities. Sizes,
qualities and output formats are setting values (1 to 32 characters among
ASCII letters, digits, `:`, `.`, `_` and `-`, case-insensitive), bounded
strings rather than closed lists, so that a new value passes through an
older peer.
