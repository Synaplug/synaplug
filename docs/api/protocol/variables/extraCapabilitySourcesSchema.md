[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / extraCapabilitySourcesSchema

# Variable: extraCapabilitySourcesSchema

> `const` **extraCapabilitySourcesSchema**: `ZodRecord`\<`ZodString`, `ZodEnum`\<\{ `declared`: `"declared"`; `default`: `"default"`; `detected`: `"detected"`; `manual`: `"manual"`; \}\>\>

Protocol 1.1: the origin of the capabilities tracked AFTER v1 (`imageGeneration`,
`text`, `pricing`, `costPerCall`), on free-form keys so that later additions get past an
older peer; an unknown key is ignored on read.

Keys match `^[a-zA-Z][a-zA-Z0-9]{0,63}$` (1 to 64 characters); values are
among [CAPABILITY\_SOURCES](CAPABILITY_SOURCES.md); at most 32 keys. The 32-key bound is a
refinement (message `too many capabilities`) that the generated JSON Schema
does not express.
