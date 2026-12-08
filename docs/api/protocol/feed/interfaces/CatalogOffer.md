[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / CatalogOffer

# Interface: CatalogOffer

A connector this host can install, with its installable versions ([installableOffers](../functions/installableOffers.md)).

## Properties

### description?

> `optional` **description?**: `Record`\<`string`, `string`\>

The connector `description` (localized text); present only when the connector has one.

***

### name

> **name**: `Record`\<`string`, `string`\>

The connector `name` (localized text).

***

### pluginId

> **pluginId**: `string`

The connector `id`.

***

### publisher

> **publisher**: `object`

The connector `publisher`.

#### id

> **id**: `string`

#### name

> **name**: `string`

***

### versions

> **versions**: `object`[]

The installable versions, newest first; never a withdrawn version.

Versions are ordered by numeric `MAJOR.MINOR.PATCH`, prerelease ignored;
ties are broken by descending string comparison, so a prerelease sorts
before its release (`1.0.1-rc.1`, `1.0.0-beta`, `1.0.0`).

#### families

> **families**: `object`[]

The capability families this version provides: 1 to 16 elements. Each
`family` matches `^[a-z][a-z0-9]*(?:\.[a-z][a-zA-Z0-9]*)+$`, at most 64
characters; each `version` is an integer of 1 or more. A host serves the
version only if it serves one of these families at that exact version.

#### products?

> `optional` **products?**: `Record`\<`string`, \{ `api`: `string`; \}\>

Named products and the API range required per product, as in the
manifest: narrows `protocol`. Keys are host product ids matching
`^[a-z][a-z0-9-]{0,31}$` (1 to 32 characters); each value is a strict
object `{ api: <range> }`, with the same range pattern as `protocol`.

#### protocol?

> `optional` **protocol?**: `string`

Protocol 1.1: the protocol API range, like the manifest's `protocol`; it
decides on its own. A range is `x.y.z`, `>=x.y.z`, `~x.y.z` or `^x.y.z`,
with 1 to 6 digits per part.

#### sha256

> **sha256**: `string`

SHA-256 digest of the package: 64 lowercase hexadecimal characters. Which
bytes it describes is not specified, and this module never checks a
downloaded package against it.

#### size

> **size**: `number`

Size of the package, in bytes: an integer from 1 to 62,914,560
([CATALOG\_PACKAGE\_MAX\_BYTES](../variables/CATALOG_PACKAGE_MAX_BYTES.md), 60 MiB). Which bytes it describes is
not specified, and this module never checks a downloaded package against
it.

#### url

> **url**: `string`

Absolute URL of the package, at most 1,024 characters: https, or http on
the loopback interface (test setups only, judged by `acceptUrl`). The
schema requires [catalogUrlKind](../functions/catalogUrlKind.md) to return `https` or `loopback`,
whatever the host's options; the host's options are applied later.

#### version

> **version**: `string`

The version, `MAJOR.MINOR.PATCH` with 1 to 6 digits per part, optionally
followed by `-` and a prerelease of 1 to 64 characters from
`[0-9A-Za-z.-]`. No build metadata. Unique within one connector (exact
string).

#### withdrawn

> **withdrawn**: `boolean`

`true` marks a withdrawn version: it is never offered, and a connector
installed at that version is updated, rolled back or disabled
([planUpdates](../functions/planUpdates.md)).
