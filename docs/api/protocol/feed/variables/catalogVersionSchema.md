[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / catalogVersionSchema

# Variable: catalogVersionSchema

> `const` **catalogVersionSchema**: `ZodObject`\<\{ `families`: `ZodArray`\<`ZodObject`\<\{ `family`: `ZodString`; `version`: `ZodNumber`; \}, `$strict`\>\>; `products`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodObject`\<\{ `api`: `ZodString`; \}, `$strict`\>\>\>; `protocol`: `ZodOptional`\<`ZodString`\>; `sha256`: `ZodString`; `size`: `ZodNumber`; `url`: `ZodString`; `version`: `ZodString`; `withdrawn`: `ZodBoolean`; \}, `$strict`\>

One version of a connector in a feed (strict object: an unknown field is
refused).

`protocol` and `products` follow the manifest rule (`judgeCompatibility`):
a version with neither `protocol` nor an entry for the host does not serve
that host. The schema accepts such a version, which then never serves any
host ([servesProduct](../functions/servesProduct.md) returns `false`).
