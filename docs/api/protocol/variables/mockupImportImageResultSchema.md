[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / mockupImportImageResultSchema

# Variable: mockupImportImageResultSchema

> `const` **mockupImportImageResultSchema**: `ZodDiscriminatedUnion`\<\[`ZodObject`\<\{ `remote`: `ZodRecord`\<`ZodString`, `ZodUnion`\<readonly \[`ZodString`, `ZodNumber`, `ZodBoolean`, `ZodNull`\]\>\>; `status`: `ZodEnum`\<\{ `cached`: `"cached"`; `imported`: `"imported"`; \}\>; \}, `$strip`\>, `ZodObject`\<\{ `status`: `ZodLiteral`\<`"route-unavailable"`\>; \}, `$strip`\>, `ZodObject`\<\{ `failure`: `ZodObject`\<\{ `kind`: `ZodString`; `reason`: `ZodOptional`\<`ZodString`\>; `status`: `ZodOptional`\<`ZodNumber`\>; \}, `$strip`\>; `status`: `ZodLiteral`\<`"failed"`\>; \}, `$strip`\>\], `"status"`\>

The result of `mockup.importImage`, a union discriminated by `status`:
`imported` or `cached` with the screen's reference, `route-unavailable`, or
`failed`. The difference between `imported` and `cached` is not specified
beyond "a single import per image and per turn".
