[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / capabilityDeclarationSchema

# Variable: capabilityDeclarationSchema

> `const` **capabilityDeclarationSchema**: `ZodObject`\<\{ `family`: `ZodString`; `features`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>; `version`: `ZodNumber`; \}, `$strict`\>

One family the connector implements, an item of `capabilities` (strict: an
unknown field makes the manifest invalid).

[readManifest](../functions/readManifest.md) keeps a declaration only when the host serves its
`family` at exactly its `version`.
