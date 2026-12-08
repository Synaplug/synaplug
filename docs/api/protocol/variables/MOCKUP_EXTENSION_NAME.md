[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / MOCKUP\_EXTENSION\_NAME

# Variable: MOCKUP\_EXTENSION\_NAME

> `const` **MOCKUP\_EXTENSION\_NAME**: `RegExp`

The name of a provider-specific operation (`mockup.extension`): `acme.projects`…

A lower-case prefix of 1 to 24 characters (`a`–`z`, then `a`–`z`, digits or
`-`), a dot, and a name of 1 to 30 characters (a letter, then letters, digits
or `-`): 55 characters at most. Since a manifest feature has at most 64
characters, an `extension:<name>` feature can only declare names of up to
54 characters. Checks the `extension:<name>` features and the `name` of
[mockupExtensionParamsSchema](mockupExtensionParamsSchema.md).
