[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / generatedImageSchema

# Variable: generatedImageSchema

> `const` **generatedImageSchema**: `ZodObject`\<\{ `data`: `ZodCustom`\<`Uint8Array`\<`ArrayBufferLike`\>, `Uint8Array`\<`ArrayBufferLike`\>\>; `mediaType`: `ZodString`; \}, `$strip`\>

A returned image: its bytes and the type the connector announces.

Before any use, the host is expected to validate every image it receives:
the format re-read from the file header (only PNG and JPEG accepted), an image
over 40 megapixels refused before any decoding, and the image re-encoded.
The schema checks only the type and the 25 MiB bound: the package performs
none of these checks, and a connector cannot assume that a given host
performs them.
