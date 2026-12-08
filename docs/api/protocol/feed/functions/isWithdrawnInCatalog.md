[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / isWithdrawnInCatalog

# Function: isWithdrawnInCatalog()

> **isWithdrawnInCatalog**(`catalog`, `pluginId`, `version`): `boolean`

Is a version withdrawn by this catalog? Used when installing from a package
signed by the catalog's publisher, checked against the last valid catalog.

## Parameters

### catalog

The last valid catalog.

#### expiresAt

`string` = `instant`

Expiry instant, in UTC ([isoInstantMs](isoInstantMs.md)), strictly later than
`publishedAt`. The feed is refused at and after this instant.

#### format

`1` = `...`

The format: the literal `1` ([CATALOG\_FORMAT](../variables/CATALOG_FORMAT.md)).

#### plugins

`object`[] = `...`

The connectors listed: 0 to 500 elements, `id` values unique.

#### publishedAt

`string` = `instant`

Publication instant, in UTC ([isoInstantMs](isoInstantMs.md)). Not compared with `now`.

#### serial

`number` = `...`

Serial number: an integer from 1 to 9,007,199,254,740,991
(`Number.MAX_SAFE_INTEGER`). It never goes backwards from one accepted
feed to the next ([judgeCatalog](judgeCatalog.md)).

### pluginId

`string`

The connector id.

### version

`string`

The exact version string.

## Returns

`boolean`

`true` when the catalog lists that exact version of that connector
  with `withdrawn: true`; `false` otherwise, including for a connector or
  version the catalog does not list.
