[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / imageBytesSchema

# Variable: imageBytesSchema

> `const` **imageBytesSchema**: `ZodCustom`\<`Uint8Array`\<`ArrayBufferLike`\>, `Uint8Array`\<`ArrayBufferLike`\>\>

Image bytes: a `Uint8Array` (a Node.js `Buffer` is one), never a string,
capped at 25 MiB. `z.custom` rather than `z.instanceof`, whose type
(`Uint8Array<ArrayBuffer>`) would reject a `Buffer` at compile time.
Shared with image generation in `ai.chat` (`imageGeneration.ts`).

The value must be a `Uint8Array` instance whose `byteLength` is at most
26,214,400 bytes (`MOCKUP_LIMITS.imageBytes`); other typed arrays and
strings, base64 included, are refused with the message
`image expected as bytes (Uint8Array), 25 MiB at most`. The schema checks
nothing else: the host is expected to validate the image itself before any
use, and the package does not do it. How bytes
travel on the wire is not specified by the package.
