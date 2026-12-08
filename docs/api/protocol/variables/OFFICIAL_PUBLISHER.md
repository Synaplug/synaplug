[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / OFFICIAL\_PUBLISHER

# Variable: OFFICIAL\_PUBLISHER

> `const` **OFFICIAL\_PUBLISHER**: `"synaplug"`

The publisher id reserved for connectors signed with the official key:
`'synaplug'`.

In this package its one effect is that `readUpdateDeclaration`
(`@synaplug/protocol/feed`) refuses the `updates` declaration of a manifest
whose id has this publisher part. Which key is the official key, and how a
host checks the signature, is not specified.
