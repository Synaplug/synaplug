[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / manifestSchema

# Variable: manifestSchema

> `const` **manifestSchema**: `ZodObject`\<\{ `capabilities`: `ZodArray`\<`ZodObject`\<\{ `family`: `ZodString`; `features`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>; `version`: `ZodNumber`; \}, `$strict`\>\>; `connection`: `ZodObject`\<\{ `fields`: `ZodArray`\<`ZodObject`\<\{ `default`: `ZodOptional`\<`ZodUnion`\<readonly \[`ZodString`, `ZodNumber`, `ZodBoolean`\]\>\>; `id`: `ZodString`; `label`: `ZodRecord`\<`ZodString`, `ZodString`\>; `required`: `ZodBoolean`; `type`: `ZodEnum`\<\{ `boolean`: `"boolean"`; `number`: `"number"`; `secret`: `"secret"`; `text`: `"text"`; `url`: `"url"`; \}\>; \}, `$strict`\>\>; `multiple`: `ZodBoolean`; \}, `$strict`\>; `description`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodString`\>\>; `entry`: `ZodObject`\<\{ `main`: `ZodString`; `runtime`: `ZodLiteral`\<`"node"`\>; \}, `$strict`\>; `files`: `ZodArray`\<`ZodObject`\<\{ `path`: `ZodString`; `sha256`: `ZodString`; `size`: `ZodNumber`; \}, `$strict`\>\>; `format`: `ZodLiteral`\<`"synaplug/1"`\>; `id`: `ZodString`; `name`: `ZodRecord`\<`ZodString`, `ZodString`\>; `permissions`: `ZodObject`\<\{ `env`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>; `files`: `ZodOptional`\<`ZodArray`\<`ZodObject`\<\{ `access`: `ZodEnum`\<\{ `read`: `"read"`; `read-write`: `"read-write"`; \}\>; `path`: `ZodString`; \}, `$strict`\>\>\>; `network`: `ZodArray`\<`ZodString`\>; `oauth`: `ZodBoolean`; `processes`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>; `storage`: `ZodBoolean`; \}, `$strict`\>; `products`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodObject`\<\{ `api`: `ZodString`; \}, `$strict`\>\>\>; `protocol`: `ZodOptional`\<`ZodString`\>; `publisher`: `ZodObject`\<\{ `id`: `ZodString`; `name`: `ZodString`; \}, `$strict`\>; `updates`: `ZodOptional`\<`ZodObject`\<\{ `publicKey`: `ZodString`; `url`: `ZodString`; \}, `$strict`\>\>; `version`: `ZodString`; \}, `$strict`\>

The `synaplug/1` manifest of a connector. Every object of the manifest is
strict: a field the schema does not define makes the whole manifest
invalid. The schema defines no default value: an optional field that is
absent stays absent.

Use [readManifest](../functions/readManifest.md) to judge a manifest for one host; this schema
checks only its shape.
