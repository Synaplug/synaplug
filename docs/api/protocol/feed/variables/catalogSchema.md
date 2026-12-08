[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / catalogSchema

# Variable: catalogSchema

> `const` **catalogSchema**: `ZodObject`\<\{ `expiresAt`: `ZodString`; `format`: `ZodLiteral`\<`1`\>; `plugins`: `ZodArray`\<`ZodObject`\<\{ `description`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodString`\>\>; `id`: `ZodString`; `name`: `ZodRecord`\<`ZodString`, `ZodString`\>; `publisher`: `ZodObject`\<\{ `id`: `ZodString`; `name`: `ZodString`; \}, `$strict`\>; `versions`: `ZodArray`\<`ZodObject`\<\{ `families`: `ZodArray`\<`ZodObject`\<\{ `family`: ...; `version`: ...; \}, `$strict`\>\>; `products`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodObject`\<..., ...\>\>\>; `protocol`: `ZodOptional`\<`ZodString`\>; `sha256`: `ZodString`; `size`: `ZodNumber`; `url`: `ZodString`; `version`: `ZodString`; `withdrawn`: `ZodBoolean`; \}, `$strict`\>\>; \}, `$strict`\>\>; `publishedAt`: `ZodString`; `serial`: `ZodNumber`; \}, `$strict`\>

A feed in the `catalog.json` format: the host's catalog, or a third-party
feed. The catalog's address is supplied by the host, and it is signed with
an Ed25519 key dedicated to connectors; this schema only reads a document
whose signature has already been verified over its exact bytes.

Strict at every level: an unknown field makes the whole document refused.
A new shape goes through `format + 1`, which older hosts refuse without
applying anything. No field has a default value.

Cross-field rules: `expiresAt` is strictly later than `publishedAt` (issue
on `expiresAt`); connector `id` values are unique (issue `duplicate id`);
within one connector, `version` strings are unique (issue
`duplicate version`).
