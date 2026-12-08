[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / capabilitySourcesSchema

# Variable: capabilitySourcesSchema

> `const` **capabilitySourcesSchema**: `ZodRecord`\<`ZodEnum`\<\{ `contextWindow`: `"contextWindow"`; `forcedToolChoice`: `"forcedToolChoice"`; `maxOutput`: `"maxOutput"`; `reasoning`: `"reasoning"`; `tools`: `"tools"`; `vision`: `"vision"`; \}\> & `$partial`, `ZodEnum`\<\{ `declared`: `"declared"`; `default`: `"default"`; `detected`: `"detected"`; `manual`: `"manual"`; \}\>\>

The origin of the v1 capabilities, field by field (`sources`): keys among
[SOURCED\_CAPABILITY\_FIELDS\_V1](SOURCED_CAPABILITY_FIELDS_V1.md), each optional, values among
[CAPABILITY\_SOURCES](CAPABILITY_SOURCES.md). Any other key is rejected.
