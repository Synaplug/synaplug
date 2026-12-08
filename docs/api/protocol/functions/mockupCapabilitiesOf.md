[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / mockupCapabilitiesOf

# Function: mockupCapabilitiesOf()

> **mockupCapabilitiesOf**(`features`): [`MockupCapabilitiesVerdict`](../type-aliases/MockupCapabilitiesVerdict.md)

Reads the declared capabilities; an inconsistent set is rejected with its reason.

The host reads the features of the family's declaration back at load time;
an inconsistent set gets the family rejected, never guessed. A feature is
either a flag (no `:`) or a value (`<key>:<value>`, split at the first `:`):

- flags: `output.html`, `output.image`, `generate`, `edit.remote`,
  `edit.image`, `reference.remote`, `reference.html`, `reference.image`,
  `design-system.remote`, `design-system.prompt`, `remote-project`,
  `recover`; protocol 1.1 adds `turn`, `import-image`, `test-connection`;
- values: `devices:<list>` (comma-separated [MOCKUP\_DEVICES](../variables/MOCKUP_DEVICES.md), for
  example `devices:DESKTOP,MOBILE`; duplicates removed, first occurrence
  order kept), `pixel-ratio:<n>` (an integer from 1 to 4),
  `max-duration-ms:<n>` (an integer of at least 1,000, lowered to
  `MOCKUP_LIMITS.maxDurationMs`, 900,000, when above it); protocol 1.1 adds
  `extension:<name>`, one per provider-specific operation
  ([MOCKUP\_EXTENSION\_NAME](../variables/MOCKUP_EXTENSION_NAME.md); duplicates ignored, at most 32 distinct
  names).

Without a value feature, the defaults are the four devices, a pixel ratio of
1 and a maximum duration of 300,000 milliseconds (5 minutes). The numbers are
parsed with JavaScript `Number()`, which also accepts forms such as `0x2`,
`2.0` or `1e6`; when a value feature is repeated, the last one wins.

The features are read in order, then the set is checked as a whole; the
first refusal met is returned. Refusal reasons:

- `unknown capability: <feature>`: a flag outside the list above, or a value
  whose key is not `devices`, `pixel-ratio`, `max-duration-ms` or `extension`;
- `unknown devices: <value>`: an item of `devices:` is not a
  [MOCKUP\_DEVICES](../variables/MOCKUP_DEVICES.md) value (an empty item included);
- `invalid pixel ratio: <value>`: not an integer from 1 to 4;
- `invalid maximum duration: <value>`: not an integer of at least 1,000;
- `invalid provider extension: <value>`: the name does not match
  [MOCKUP\_EXTENSION\_NAME](../variables/MOCKUP_EXTENSION_NAME.md);
- `more than 32 provider extensions`: a 33rd distinct extension name;
- `no output declared (output.html or output.image)`: neither output flag;
- `edit.image without output.image`;
- `design-system.remote and design-system.prompt together`;
- `neither generate nor recover` (a provider that only reads screens back is
  valid).

No other combination is checked (for example `import-image` without `turn`).

## Parameters

### features

readonly `string`[]

The `features` of the `design.mockup` capability
  declaration of a manifest.

## Returns

[`MockupCapabilitiesVerdict`](../type-aliases/MockupCapabilitiesVerdict.md)

`{ ok: true, capabilities }` with the [MockupCapabilities](../interfaces/MockupCapabilities.md)
  read, or `{ ok: false, reason }` with the first refusal met. It never throws.
