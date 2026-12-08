[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / UpdatePlan

# Type Alias: UpdatePlan

> **UpdatePlan** = \{ `kind`: `"refused"`; `reason`: [`CatalogRefusal`](CatalogRefusal.md); \} \| \{ `actions`: [`UpdateAction`](UpdateAction.md)[]; `kind`: `"ok"`; `serial`: `number`; \}

The result of [planUpdates](../functions/planUpdates.md): `refused` with the reason when the feed
cannot be used (no action at all), or `ok` with the feed's `serial` and at
most one action per installed connector, in the order of `installed`.
