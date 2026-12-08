[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / MOCKUP\_LIMITS

# Variable: MOCKUP\_LIMITS

> `const` **MOCKUP\_LIMITS**: `object`

The named bounds of the `design.mockup` family. String lengths count
characters (Unicode code points), as the zod schemas do; the serialized
sizes (`remoteJsonChars`, `themeJsonChars`) count the UTF-16 code units of
the compact JSON text (`JSON.stringify(value).length`).

## Type Declaration

### detailChars

> `readonly` **detailChars**: `2048` = `2_048`

A provider text: 2,048 characters (code points). It bounds `detail` (of an
outcome or a result), `providerNote`, `htmlNote`, `reportDetail` and
`notes[].detail`.

### htmlChars

> `readonly` **htmlChars**: `number`

The HTML code of one screen: 5,242,880 characters (code points), for
`files.html` and `reference.html`.

### imageBytes

> `readonly` **imageBytes**: `number`

One image received from a provider: 26,214,400 bytes (25 MiB), the
`byteLength` bound of [imageBytesSchema](imageBytesSchema.md). It applies to every image of
the family (`files.image`, `reference.image`, `target.image`, the image of
`mockup.importImage`) and to every image of image generation in `ai.chat`.

### maxDurationMs

> `readonly` **maxDurationMs**: `number`

The longest time limit a provider can declare: 900,000 milliseconds
(15 minutes). A `max-duration-ms:` feature above it is lowered to it by
[mockupCapabilitiesOf](../functions/mockupCapabilitiesOf.md); it is also the maximum of `fallbackMinMs` in a
`mockup.openTurn` result.

### noticeChars

> `readonly` **noticeChars**: `number`

Notices of a turn: 16,384 characters (code points), for `notices` of a
`ready` `mockup.openTurn` result and `text` of a `refused` one.

### priorStateChars

> `readonly` **priorStateChars**: `number`

Opaque prior state supplied by the host for this provider (`priorState`):
1,048,576 characters (code points).

### promptChars

> `readonly` **promptChars**: `number`

The prompt of a mockup request (`request.prompt`): 65,536 characters (code
points). Image generation reuses it for its own prompts
(`IMAGE_GENERATION_LIMITS.promptChars`).

### remoteJsonChars

> `readonly` **remoteJsonChars**: `number`

An opaque reference to the provider (`RemoteRef`), serialized: 16,384
serialized characters (UTF-16 code units of `JSON.stringify`). Checked by
a refinement of [remoteRefSchema](remoteRefSchema.md) (message `reference too large`).

### themeJsonChars

> `readonly` **themeJsonChars**: `number`

Theme rendered by the provider, serialized: 65,536 serialized characters
(UTF-16 code units of `JSON.stringify`). The same bound applies to every
opaque JSON object of the family: `theme`, `designTokens`, `brief`, and the
`payload` and result of `mockup.extension` (message `object too large`).

### turnMockups

> `readonly` **turnMockups**: `2000` = `2_000`

Mockups described when a turn is opened (`mockup.openTurn`): 2,000
elements of `mockups`.
