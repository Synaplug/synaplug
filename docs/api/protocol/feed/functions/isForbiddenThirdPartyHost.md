[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / isForbiddenThirdPartyHost

# Function: isForbiddenThirdPartyHost()

> **isForbiddenThirdPartyHost**(`host`): `boolean`

Is the host name of a third-party URL refused outright, without DNS?
`localhost` and `*.localhost`; a private or special IP address; and any
ambiguous numeric form (a last label made of digits or `0x…` outside a
canonical dotted IPv4: a URL parser would read it as an IPv4 address, for
example `0177.0.0.1` or `10.1`).

The name is lowercased and one trailing dot is removed first. Any literal
IPv6 address (a name that starts with `[` or contains `:`) is refused, even
a public one. A canonical dotted IPv4 address (four decimal octets 0 to 255,
without leading zeros) is refused only when it is private or special, with
the IPv4 blocks of [isPrivateOrSpecialAddress](isPrivateOrSpecialAddress.md).

## Parameters

### host

`string`

The host name of the URL, without the port.

## Returns

`boolean`

`true` when the host name is refused, `false` otherwise.
