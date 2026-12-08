[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / installableOffers

# Function: installableOffers()

> **installableOffers**(`catalog`, `product`, `options`): [`CatalogOffer`](../interfaces/CatalogOffer.md)[]

What this product and API can install: per connector, its non-withdrawn versions that serve the product.

For each connector, in catalog order, keeps the versions that are not
withdrawn, that serve the product ([servesProduct](servesProduct.md)), and whose `url`
passes [acceptUrl](acceptUrl.md). The catalog is not judged here: call
[judgeCatalog](judgeCatalog.md) first.

## Parameters

### catalog

A catalog returned by [readCatalog](readCatalog.md).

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

### product

[`CatalogProduct`](../interfaces/CatalogProduct.md)

The host product.

### options

`allowLoopback`: whether loopback package URLs are
  accepted (test setups only).

#### allowLoopback

`boolean`

## Returns

[`CatalogOffer`](../interfaces/CatalogOffer.md)[]

One offer per connector that has at least one such version, with
  its versions newest first; a connector without any is left out.
