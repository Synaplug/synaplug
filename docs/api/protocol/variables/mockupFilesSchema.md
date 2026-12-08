[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / mockupFilesSchema

# Variable: mockupFilesSchema

> `const` **mockupFilesSchema**: `ZodObject`\<\{ `designTokens`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodUnknown`\>\>; `device`: `ZodOptional`\<`ZodEnum`\<\{ `AGNOSTIC`: `"AGNOSTIC"`; `DESKTOP`: `"DESKTOP"`; `MOBILE`: `"MOBILE"`; `TABLET`: `"TABLET"`; \}\>\>; `generatedBy`: `ZodOptional`\<`ZodString`\>; `height`: `ZodOptional`\<`ZodNumber`\>; `html`: `ZodOptional`\<`ZodString`\>; `image`: `ZodOptional`\<`ZodCustom`\<`Uint8Array`\<`ArrayBufferLike`\>, `Uint8Array`\<`ArrayBufferLike`\>\>\>; `imageMediaType`: `ZodOptional`\<`ZodEnum`\<\{ `image/jpeg`: `"image/jpeg"`; `image/png`: `"image/png"`; \}\>\>; `kind`: `ZodEnum`\<\{ `html`: `"html"`; `image`: `"image"`; \}\>; `pixelRatio`: `ZodOptional`\<`ZodNumber`\>; `remote`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodUnion`\<readonly \[`ZodString`, `ZodNumber`, `ZodBoolean`, `ZodNull`\]\>\>\>; `screenType`: `ZodOptional`\<`ZodString`\>; `theme`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodUnknown`\>\>; `width`: `ZodOptional`\<`ZodNumber`\>; \}, `$strip`\>

The files of a screen, RAW: the host is expected to validate them before any use.

The validation expected of a host: for an image, the header, 25 MiB,
40 megapixels, decoding, PNG, a thumbnail; for HTML, 5 MiB and that it
renders. Only the size bounds are in the schema: the package performs none
of the other checks, and a connector cannot assume that a given host
performs them. The schema does not tie `kind` to the other fields
(`kind: 'html'` without `html` is valid): consistency is left to the host.
