[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / permissionsSchema

# Variable: permissionsSchema

> `const` **permissionsSchema**: `ZodObject`\<\{ `env`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>; `files`: `ZodOptional`\<`ZodArray`\<`ZodObject`\<\{ `access`: `ZodEnum`\<\{ `read`: `"read"`; `read-write`: `"read-write"`; \}\>; `path`: `ZodString`; \}, `$strict`\>\>\>; `network`: `ZodArray`\<`ZodString`\>; `oauth`: `ZodBoolean`; `processes`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>; `storage`: `ZodBoolean`; \}, `$strict`\>

The manifest's `permissions` block (strict: an unknown permission makes the
manifest invalid).
`network`, `oauth` and `storage` are required; `files`, `processes` and
`env` are protocol 1.1 additions and optional. The schema defines no
default value.
