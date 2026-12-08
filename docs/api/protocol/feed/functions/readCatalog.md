[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / readCatalog

# Function: readCatalog()

> **readCatalog**(`raw`): [`CatalogReading`](../type-aliases/CatalogReading.md)

Reads a catalog that is ALREADY VERIFIED (signature) and decoded (`JSON.parse`).

The detached Ed25519 signature is verified by the host over the exact bytes
of the file, before any parsing; this function never sees bytes. It checks
the value against [catalogSchema](../variables/catalogSchema.md).

## Parameters

### raw

`unknown`

The decoded document.

## Returns

[`CatalogReading`](../type-aliases/CatalogReading.md)

`{ ok: true, catalog }`, or `{ ok: false, issues }` with at most
  20 issues when the document does not match [catalogSchema](../variables/catalogSchema.md) (unknown
  field, `format` other than [CATALOG\_FORMAT](../variables/CATALOG_FORMAT.md), bound exceeded,
  invalid instant or URL, duplicate id or version, `expiresAt` not later
  than `publishedAt`).
