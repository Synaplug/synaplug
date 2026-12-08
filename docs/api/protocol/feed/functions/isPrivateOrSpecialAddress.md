[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / isPrivateOrSpecialAddress

# Function: isPrivateOrSpecialAddress()

> **isPrivateOrSpecialAddress**(`address`): `boolean`

A literal IP address (dotted IPv4, or IPv6, brackets allowed) that is
private or special. Also used to judge the addresses returned by DNS
resolution. A string that is not an IP address yields `false`.

IPv4 blocks refused: `0.0.0.0/8`, `10.0.0.0/8`, `100.64.0.0/10`,
`127.0.0.0/8`, `169.254.0.0/16`, `172.16.0.0/12`, `192.0.0.0/24`,
`192.0.2.0/24`, `192.168.0.0/16`, `198.18.0.0/15`, `198.51.100.0/24`,
`203.0.113.0/24`, and `224.0.0.0` and above.

IPv6 addresses refused: `::` and `::1`; `fc00::/7`; `fe80::/10`;
`ff00::/8`; `2001:db8::/32`; an IPv4-mapped (`::ffff:a.b.c.d`),
IPv4-compatible (`::a.b.c.d`) or NAT64 (`64:ff9b::/32`) address whose
embedded IPv4 address is refused, written in dotted form or as two
hexadecimal groups. An optional zone (`%en0`) of an IPv6 address is
ignored. These lists are exhaustive: other special-purpose blocks are not
refused.

## Parameters

### address

`string`

A literal IP address: a canonical dotted IPv4 address, or
  an IPv6 address with or without brackets.

## Returns

`boolean`

`true` when the address is private or special, and for any IPv6
  form that cannot be parsed (for example `1::2::3`); `false` for a public
  address and for a string that is neither a canonical dotted IPv4 address
  nor contains `:` (for example `example.org` or `10.1`).
