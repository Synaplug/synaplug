[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / DeclarationReading

# Type Alias: DeclarationReading

> **DeclarationReading** = \{ `kind`: `"none"`; \} \| \{ `declaration`: [`UpdateDeclaration`](UpdateDeclaration.md); `kind`: `"declared"`; \} \| \{ `kind`: `"invalid"`; `reason`: `"shape"` \| `"url"` \| `"official_publisher"`; \}

The result of [readUpdateDeclaration](../functions/readUpdateDeclaration.md): `none` (no `updates` field, no
network updates), `declared` with the declaration, or `invalid` with the
reason: `shape` (does not match `updateDeclarationSchema`), `url` (refused
by [acceptThirdPartyUrl](../functions/acceptThirdPartyUrl.md)) or `official_publisher` (the connector
belongs to the reserved publisher). What a host does with an `invalid`
reading is not specified.
