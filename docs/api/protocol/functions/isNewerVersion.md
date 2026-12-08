[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / isNewerVersion

# Function: isNewerVersion()

> **isNewerVersion**(`a`, `b`): `boolean`

True if `a` is a strictly newer version than `b` (prerelease ignored).

Major, minor and patch are compared as numbers (`1.10.0` is newer than
`1.9.0`); `isNewerVersion('1.0.0', '1.0.0-beta')` is `false`.

## Parameters

### a

`string`

The candidate version.

### b

`string`

The version to compare against.

## Returns

`boolean`

`true` if `a` is strictly newer than `b`; `false` otherwise, and
  also when either string does not match the manifest `version` pattern.
