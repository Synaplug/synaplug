[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / mockupExtensionResultSchema

# Variable: mockupExtensionResultSchema

> `const` **mockupExtensionResultSchema**: `ZodRecord`\<`ZodString`, `ZodUnknown`\> = `jsonRecord`

The result of `mockup.extension`: an opaque JSON object (keys of at most 128
characters, at most 65,536 serialized characters), which the host validates
against its own schema for the operation before any use.
