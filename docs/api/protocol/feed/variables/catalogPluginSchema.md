[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / catalogPluginSchema

# Variable: catalogPluginSchema

> `const` **catalogPluginSchema**: `ZodObject`\<\{ `description`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodString`\>\>; `id`: `ZodString`; `name`: `ZodRecord`\<`ZodString`, `ZodString`\>; `publisher`: `ZodObject`\<\{ `id`: `ZodString`; `name`: `ZodString`; \}, `$strict`\>; `versions`: `ZodArray`\<`ZodObject`\<\{ `families`: `ZodArray`\<`ZodObject`\<\{ `family`: `ZodString`; `version`: `ZodNumber`; \}, `$strict`\>\>; `products`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodObject`\<\{ `api`: `ZodString`; \}, `$strict`\>\>\>; `protocol`: `ZodOptional`\<`ZodString`\>; `sha256`: `ZodString`; `size`: `ZodNumber`; `url`: `ZodString`; `version`: `ZodString`; `withdrawn`: `ZodBoolean`; \}, `$strict`\>\>; \}, `$strict`\>

One connector in a feed, with its versions (strict object: an unknown field is refused).
