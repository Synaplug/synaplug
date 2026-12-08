[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / readUpdateDeclaration

# Function: readUpdateDeclaration()

> **readUpdateDeclaration**(`manifest`, `options`): [`DeclarationReading`](../type-aliases/DeclarationReading.md)

The `updates` field of a (raw) manifest. The URL must be an absolute https
URL (http on the loopback interface only in test setups).

Reads the field from a raw manifest (`unknown`) or one that has already
been read; the rest of the manifest is not validated. The URL must also
pass [acceptThirdPartyUrl](acceptThirdPartyUrl.md): https to a public host name. A connector
of the reserved publisher `synaplug` (`OFFICIAL_PUBLISHER`) declares
nothing: official connectors follow the catalog.

## Parameters

### manifest

`unknown`

The manifest, raw or already read.

### options

`allowLoopback`: whether an http URL on the loopback
  interface is accepted (test setups only).

#### allowLoopback

`boolean`

## Returns

[`DeclarationReading`](../type-aliases/DeclarationReading.md)

In this order: `{ kind: 'none' }` when the manifest is not a plain
  object or has no own `updates` property; `invalid` with reason
  `official_publisher` when `id` is a string containing a dot whose
  publisher (the part before the first dot) is `synaplug`, checked before
  the shape; `invalid` with reason `shape` when `updates` does not match
  `updateDeclarationSchema`; `invalid` with reason `url` when
  [acceptThirdPartyUrl](acceptThirdPartyUrl.md) refuses the URL; `declared` otherwise.
