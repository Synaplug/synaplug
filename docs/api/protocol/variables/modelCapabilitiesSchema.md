[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / modelCapabilitiesSchema

# Variable: modelCapabilitiesSchema

> `const` **modelCapabilitiesSchema**: `ZodObject`\<\{ `contextWindow`: `ZodNumber`; `costPerCall`: `ZodOptional`\<`ZodEnum`\<\{ `metered`: `"metered"`; `none`: `"none"`; \}\>\>; `forcedToolChoice`: `ZodEnum`\<\{ `no`: `"no"`; `unknown`: `"unknown"`; `yes`: `"yes"`; \}\>; `imageGeneration`: `ZodOptional`\<`ZodObject`\<\{ `approxLatencySeconds`: `ZodNumber`; `maxImagesPerCall`: `ZodNumber`; `maxReferenceImages`: `ZodOptional`\<`ZodNumber`\>; `outputFormats`: `ZodArray`\<`ZodString`\>; `priceUsd`: `ZodOptional`\<`ZodArray`\<`ZodObject`\<\{ `quality`: `ZodOptional`\<`ZodString`\>; `size`: `ZodString`; `usd`: `ZodNumber`; \}, `$strip`\>\>\>; `qualities`: `ZodArray`\<`ZodString`\>; `sizes`: `ZodArray`\<`ZodString`\>; `supportsEdit`: `ZodBoolean`; `supportsMultipleOutputs`: `ZodBoolean`; `supportsTransparency`: `ZodBoolean`; \}, `$strip`\>\>; `maxOutput`: `ZodNumber`; `pricing`: `ZodOptional`\<`ZodObject`\<\{ `cachedInputPerMTokUsd`: `ZodOptional`\<`ZodNumber`\>; `cacheWritePerMTokUsd`: `ZodOptional`\<`ZodNumber`\>; `inputPerMTokUsd`: `ZodNumber`; `outputPerMTokUsd`: `ZodNumber`; \}, `$strip`\>\>; `promptCache`: `ZodBoolean`; `reasoning`: `ZodBoolean`; `reasoningEffort`: `ZodOptional`\<`ZodBoolean`\>; `streaming`: `ZodBoolean`; `text`: `ZodOptional`\<`ZodBoolean`\>; `tools`: `ZodEnum`\<\{ `no`: `"no"`; `unknown`: `"unknown"`; `yes`: `"yes"`; \}\>; `vision`: `ZodBoolean`; \}, `$strip`\>

What a model supports. It appears in a model entry, in a probe result, and
in the `capabilities` the host passes to `ai.chat`. The fields marked
"Protocol 1.1" are dropped by a 1.0 peer.
