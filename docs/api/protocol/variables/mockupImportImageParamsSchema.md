[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / mockupImportImageParamsSchema

# Variable: mockupImportImageParamsSchema

> `const` **mockupImportImageParamsSchema**: `ZodObject`\<\{ `connectionId`: `ZodString`; `image`: `ZodCustom`\<`Uint8Array`\<`ArrayBufferLike`\>, `Uint8Array`\<`ArrayBufferLike`\>\>; `mediaType`: `ZodEnum`\<\{ `image/jpeg`: `"image/jpeg"`; `image/png`: `"image/png"`; \}\>; `projectKey`: `ZodString`; `title`: `ZodString`; `turnId`: `ZodOptional`\<`ZodString`\>; \}, `$strip`\>

`mockup.importImage` (`import-image` flag): an image (already prepared by the host) becomes a screen.

The result is a [MockupImportImageResult](../type-aliases/MockupImportImageResult.md).
