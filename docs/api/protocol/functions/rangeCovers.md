[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / rangeCovers

# Function: rangeCovers()

> **rangeCovers**(`range`, `version`): `boolean`

True if `version` (x.y.z) falls within `range` (`x.y.z`, `^x.y.z`, `~x.y.z`, `>=x.y.z`).

With `base` the version of the range, and versions compared by major, then
minor, then patch as numbers, `range` covers `version` when:
- no operator: `version` equals `base`;
- `>=`: `version` is at least `base`;
- `~`: `version` is at least `base`, with the same major and minor;
- `^`: `version` is at least `base`, and has the same major if
  `base.major > 0`; else the same minor (major 0) if `base.minor > 0`; else
  `version` equals `base`.

The prerelease label of `version` is ignored
(`rangeCovers('^1.1.0', '1.1.0-rc.1')` is `true`).

## Parameters

### range

`string`

A range: an optional operator (`^`, `~`, `>=`) followed by
  `x.y.z`, each part 1 to 6 digits; no prerelease, whitespace, wildcard or
  combination.

### version

`string`

A version matching the manifest `version` pattern.

## Returns

`boolean`

`true` if `range` covers `version`; `false` otherwise, and also
  when `range` or `version` does not match its syntax.
