[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / filePermissionSchema

# Variable: filePermissionSchema

> `const` **filePermissionSchema**: `ZodObject`\<\{ `access`: `ZodEnum`\<\{ `read`: `"read"`; `read-write`: `"read-write"`; \}\>; `path`: `ZodString`; \}, `$strict`\>

One item of `permissions.files` (strict: an unknown field makes the
manifest invalid).

A refused path gives this issue message:
`path refused: must be absolute or under ~/, without .., and neither the root nor ~ alone`.
