[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / acceptThirdPartyUrl

# Function: acceptThirdPartyUrl()

> **acceptThirdPartyUrl**(`url`, `options`): `boolean`

Is a THIRD-PARTY URL (feed, signature, package) accepted? https only, to a
public host name (`isForbiddenThirdPartyHost`); in test setups, http on the
loopback interface, as for the catalog. DNS resolution is judged
separately, by the host's network layer, before each request.

Before each request, the host's network layer refuses a host name any of
whose resolved addresses is private or special
([isPrivateOrSpecialAddress](isPrivateOrSpecialAddress.md)). How redirects are followed is not
specified.

## Parameters

### url

`string`

The third-party URL to judge.

### options

`allowLoopback`: whether a URL of kind `loopback` is
  accepted (test setups only).

#### allowLoopback

`boolean`

## Returns

`boolean`

`true` for a URL of kind `https` whose host name is not refused by
  [isForbiddenThirdPartyHost](isForbiddenThirdPartyHost.md), or of kind `loopback` when
  `allowLoopback` is `true`; `false` otherwise.
