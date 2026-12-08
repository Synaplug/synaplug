[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / acceptUrl

# Function: acceptUrl()

> **acceptUrl**(`url`, `options`): `boolean`

Is the URL accepted? Loopback only when the host allows it (test setups).

The rule for the host's own catalog and its packages. It does not look at
the address the host name designates: `https://10.0.0.1/catalog.json` is
accepted. Third-party URLs follow [acceptThirdPartyUrl](acceptThirdPartyUrl.md).

## Parameters

### url

`string`

The URL to judge.

### options

`allowLoopback`: whether a URL of kind `loopback` is
  accepted (test setups only).

#### allowLoopback

`boolean`

## Returns

`boolean`

`true` for a URL of kind `https`, or of kind `loopback` when
  `allowLoopback` is `true`; `false` otherwise.
