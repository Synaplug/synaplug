[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / PlanInput

# Interface: PlanInput

The input of [planUpdates](../functions/planUpdates.md).

## Properties

### allowLoopback

> **allowLoopback**: `boolean`

Whether loopback package URLs are accepted (test setups only).

***

### catalog

> **catalog**: `object`

A catalog returned by [readCatalog](../functions/readCatalog.md).

#### expiresAt

> **expiresAt**: `string` = `instant`

Expiry instant, in UTC ([isoInstantMs](../functions/isoInstantMs.md)), strictly later than
`publishedAt`. The feed is refused at and after this instant.

#### format

> **format**: `1`

The format: the literal `1` ([CATALOG\_FORMAT](../variables/CATALOG_FORMAT.md)).

#### plugins

> **plugins**: `object`[]

The connectors listed: 0 to 500 elements, `id` values unique.

#### publishedAt

> **publishedAt**: `string` = `instant`

Publication instant, in UTC ([isoInstantMs](../functions/isoInstantMs.md)). Not compared with `now`.

#### serial

> **serial**: `number`

Serial number: an integer from 1 to 9,007,199,254,740,991
(`Number.MAX_SAFE_INTEGER`). It never goes backwards from one accepted
feed to the next ([judgeCatalog](../functions/judgeCatalog.md)).

***

### installed

> **installed**: readonly [`InstalledForUpdate`](InstalledForUpdate.md)[]

The installed connectors.

***

### lastSerialSeen

> **lastSerialSeen**: `number`

The last accepted `serial`.

***

### now

> **now**: `number`

The current time, in milliseconds since the Unix epoch.

***

### product

> **product**: [`CatalogProduct`](CatalogProduct.md)

The host product.
