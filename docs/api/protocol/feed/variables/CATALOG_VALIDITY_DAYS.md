[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / CATALOG\_VALIDITY\_DAYS

# Variable: CATALOG\_VALIDITY\_DAYS

> `const` **CATALOG\_VALIDITY\_DAYS**: `90` = `90`

Validity period of a published catalog: 90 days.

Not enforced: neither [readCatalog](../functions/readCatalog.md) nor [judgeCatalog](../functions/judgeCatalog.md) checks
it. Only `expiresAt` is judged against `now`, so a catalog whose
`expiresAt` is any time after `publishedAt` is accepted.
