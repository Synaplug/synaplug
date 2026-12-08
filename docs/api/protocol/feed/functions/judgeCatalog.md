[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / judgeCatalog

# Function: judgeCatalog()

> **judgeCatalog**(`catalog`, `input`): \{ `ok`: `true`; \} \| \{ `ok`: `false`; `reason`: [`CatalogRefusal`](../type-aliases/CatalogRefusal.md); \}

Can the catalog be used? `serial` never goes backwards (the same serial is
the same catalog read again), and the catalog has not expired at `now`
(freeze protection: a catalog held back by a third party stops being used).

Pure: the current time and the last accepted serial are inputs. The checks
run in order: serial first, then expiry. `publishedAt` is not compared with
`now`, and `CATALOG_VALIDITY_DAYS` is not checked. Where `lastSerialSeen`
is stored, its initial value and when it is updated are not specified.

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
feed to the next (judgeCatalog).

### input

`now`: the current time, in milliseconds since the Unix
  epoch; `lastSerialSeen`: the last accepted `serial`.

#### lastSerialSeen

`number`

#### now

`number`

## Returns

\{ `ok`: `true`; \} \| \{ `ok`: `false`; `reason`: [`CatalogRefusal`](../type-aliases/CatalogRefusal.md); \}

`{ ok: true }`, or `{ ok: false, reason }` with `serial_rollback`
  when `catalog.serial < lastSerialSeen` (a serial equal to it is
  accepted), or `expired` when `now >= expiresAt`.
