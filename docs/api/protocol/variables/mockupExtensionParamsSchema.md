[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / mockupExtensionParamsSchema

# Variable: mockupExtensionParamsSchema

> `const` **mockupExtensionParamsSchema**: `ZodObject`\<\{ `connectionId`: `ZodString`; `name`: `ZodString`; `payload`: `ZodRecord`\<`ZodString`, `ZodUnknown`\>; `projectKey`: `ZodString`; \}, `$strip`\>

`mockup.extension` (`extension:<name>` values): a provider-specific operation
(e.g. reading and changing the linked remote project). The host only calls the
declared names (`extension:<name>`), and validates the result against ITS OWN
schema for that operation before any use.

The schema of each operation is private to the host and the connector that
agree on it; the protocol defines no registry of names. The result is a
[MockupExtensionResult](../type-aliases/MockupExtensionResult.md).
