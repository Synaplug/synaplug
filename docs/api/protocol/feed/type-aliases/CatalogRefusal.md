[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / CatalogRefusal

# Type Alias: CatalogRefusal

> **CatalogRefusal** = `"serial_rollback"` \| `"expired"`

Why [judgeCatalog](../functions/judgeCatalog.md) refuses a feed: `serial_rollback` (its `serial` is
lower than the last one accepted) or `expired` (`now` is at or after its
`expiresAt`).
