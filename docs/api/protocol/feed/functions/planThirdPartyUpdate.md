[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / planThirdPartyUpdate

# Function: planThirdPartyUpdate()

> **planThirdPartyUpdate**(`input`): [`UpdatePlan`](../type-aliases/UpdatePlan.md) \| \{ `kind`: `"refused"`; `reason`: `"feed_scope"`; \}

The plan for a third-party feed: it must list only THIS connector (a
third-party key never updates another connector), then the catalog rules
apply (serial, expiry, higher non-withdrawn version, withdrawal).

The scope check comes before the serial and expiry checks. Then every
version whose `url` fails [acceptThirdPartyUrl](acceptThirdPartyUrl.md) is removed, unless it
is withdrawn: a version at a local or special address is never offered,
while a withdrawn version keeps its effect (going back to the previous
version or disabling). [planUpdates](planUpdates.md) then applies with the same
inputs. The feed's `name` and `publisher` are not compared with the
installed manifest, and the publisher is not checked here: the declaration
is expected to have been read first with [readUpdateDeclaration](readUpdateDeclaration.md).

## Parameters

### input

`feed`: the feed, already verified and read with
  [readCatalog](readCatalog.md); `installed`: the installed connector; `product`: the
  host product; `now`: the current time, in milliseconds since the Unix
  epoch; `lastSerialSeen`: the last accepted `serial`; `allowLoopback`:
  whether loopback URLs are accepted (test setups only).

#### allowLoopback

`boolean`

#### feed

\{ `expiresAt`: `string`; `format`: `1`; `plugins`: `object`[]; `publishedAt`: `string`; `serial`: `number`; \}

#### feed.expiresAt

`string` = `instant`

Expiry instant, in UTC ([isoInstantMs](isoInstantMs.md)), strictly later than
`publishedAt`. The feed is refused at and after this instant.

#### feed.format

`1` = `...`

The format: the literal `1` ([CATALOG\_FORMAT](../variables/CATALOG_FORMAT.md)).

#### feed.plugins

`object`[] = `...`

The connectors listed: 0 to 500 elements, `id` values unique.

#### feed.publishedAt

`string` = `instant`

Publication instant, in UTC ([isoInstantMs](isoInstantMs.md)). Not compared with `now`.

#### feed.serial

`number` = `...`

Serial number: an integer from 1 to 9,007,199,254,740,991
(`Number.MAX_SAFE_INTEGER`). It never goes backwards from one accepted
feed to the next ([judgeCatalog](judgeCatalog.md)).

#### installed

[`InstalledForUpdate`](../interfaces/InstalledForUpdate.md)

#### lastSerialSeen

`number`

#### now

`number`

#### product

[`CatalogProduct`](../interfaces/CatalogProduct.md)

## Returns

[`UpdatePlan`](../type-aliases/UpdatePlan.md) \| \{ `kind`: `"refused"`; `reason`: `"feed_scope"`; \}

`{ kind: 'refused', reason: 'feed_scope' }` when the feed does not
  list exactly one connector whose `id` equals `installed.pluginId`;
  otherwise the result of [planUpdates](planUpdates.md), which may itself be refused
  (`serial_rollback`, `expired`).
