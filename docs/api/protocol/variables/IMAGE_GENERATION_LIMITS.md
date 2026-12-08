[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / IMAGE\_GENERATION\_LIMITS

# Variable: IMAGE\_GENERATION\_LIMITS

> `const` **IMAGE\_GENERATION\_LIMITS**: `object`

The named bounds of image generation. String lengths count characters
(Unicode code points), as the zod schemas do. Each single image is also
bounded by `MOCKUP_LIMITS.imageBytes`: 26,214,400 bytes (25 MiB).

## Type Declaration

### imagesPerCall

> `readonly` **imagesPerCall**: `16` = `16`

Images requested or returned by one call: 16 elements. It bounds `n`, the
capability's `maxImagesPerCall`, the `images` of a result and
`usage.images`.

### listedValues

> `readonly` **listedValues**: `32` = `32`

Values listed by a capability: 32 elements, for `sizes` (1 to 32),
`qualities` and `outputFormats` (0 to 32).

### prices

> `readonly` **prices**: `128` = `128`

Entries of the capability's `priceUsd`: 128 elements.

### promptChars

> `readonly` **promptChars**: `number` = `MOCKUP_LIMITS.promptChars`

65,536 characters (code points), defined as `MOCKUP_LIMITS.promptChars`:
the length of `prompt` (1 to 65,536) and of `revisedPrompt`.

### referenceBytes

> `readonly` **referenceBytes**: `number`

All reference images of one call, combined: 67,108,864 bytes (64 MiB),
the sum of their `byteLength` (message `reference images too large in
total`). The image to edit of `ai.editImage` does not count toward it.

### referenceImages

> `readonly` **referenceImages**: `16` = `16`

Reference images of one call: 16 elements. It bounds `references` and the
capability's `maxReferenceImages`.

### resultBytes

> `readonly` **resultBytes**: `number`

All images returned by one call, combined: 134,217,728 bytes (128 MiB),
the sum of their `byteLength` (message `images too large in total`).
