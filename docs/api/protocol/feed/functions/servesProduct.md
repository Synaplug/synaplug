[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / servesProduct

# Function: servesProduct()

> **servesProduct**(`entry`, `product`): `boolean`

A version this product can install: the protocol range first, then the
product's own range if the product is named (`judgeCompatibility`, the
manifest rule), and at least one known family.

The `protocol` range, if present, must cover `product.protocol`; the range
listed for `product.id` in `products`, if present, must cover
`product.api`; at least one of the two must be present. A version with
neither never serves any host.

## Parameters

### entry

The version entry.

#### families

`object`[] = `...`

The capability families this version provides: 1 to 16 elements. Each
`family` matches `^[a-z][a-z0-9]*(?:\.[a-z][a-zA-Z0-9]*)+$`, at most 64
characters; each `version` is an integer of 1 or more. A host serves the
version only if it serves one of these families at that exact version.

#### products?

`Record`\<`string`, \{ `api`: `string`; \}\> = `...`

Named products and the API range required per product, as in the
manifest: narrows `protocol`. Keys are host product ids matching
`^[a-z][a-z0-9-]{0,31}$` (1 to 32 characters); each value is a strict
object `{ api: <range> }`, with the same range pattern as `protocol`.

#### protocol?

`string` = `...`

Protocol 1.1: the protocol API range, like the manifest's `protocol`; it
decides on its own. A range is `x.y.z`, `>=x.y.z`, `~x.y.z` or `^x.y.z`,
with 1 to 6 digits per part.

#### sha256

`string` = `...`

SHA-256 digest of the package: 64 lowercase hexadecimal characters. Which
bytes it describes is not specified, and this module never checks a
downloaded package against it.

#### size

`number` = `...`

Size of the package, in bytes: an integer from 1 to 62,914,560
([CATALOG\_PACKAGE\_MAX\_BYTES](../variables/CATALOG_PACKAGE_MAX_BYTES.md), 60 MiB). Which bytes it describes is
not specified, and this module never checks a downloaded package against
it.

#### url

`string` = `...`

Absolute URL of the package, at most 1,024 characters: https, or http on
the loopback interface (test setups only, judged by `acceptUrl`). The
schema requires [catalogUrlKind](catalogUrlKind.md) to return `https` or `loopback`,
whatever the host's options; the host's options are applied later.

#### version

`string` = `...`

The version, `MAJOR.MINOR.PATCH` with 1 to 6 digits per part, optionally
followed by `-` and a prerelease of 1 to 64 characters from
`[0-9A-Za-z.-]`. No build metadata. Unique within one connector (exact
string).

#### withdrawn

`boolean` = `...`

`true` marks a withdrawn version: it is never offered, and a connector
installed at that version is updated, rolled back or disabled
([planUpdates](planUpdates.md)).

### product

[`CatalogProduct`](../interfaces/CatalogProduct.md)

The host product.

## Returns

`boolean`

`true` when the entry is compatible and at least one item of
  `entry.families` has `product.families[family] === version`; `false`
  otherwise. Withdrawal and URL are not looked at.
