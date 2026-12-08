[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / hasPathMetacharacter

# Function: hasPathMetacharacter()

> **hasPathMetacharacter**(`value`): `boolean`

The characters a path passed as `--allow-fs-*` never contains: `*` and `?`
(wildcards), `,` (list separator) — they would widen access beyond the path
shown —, the double quote, and control characters.

The control characters are those below U+0020, and U+007F. C1 control
characters (U+0080 to U+009F) and spaces are not refused.

## Parameters

### value

`string`

The declared path (or any string) to inspect.

## Returns

`boolean`

`true` if `value` contains `*`, `?`, `,`, `"`, a character below
  U+0020 or U+007F; `false` otherwise.
