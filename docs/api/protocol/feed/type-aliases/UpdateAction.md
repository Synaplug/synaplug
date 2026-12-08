[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / UpdateAction

# Type Alias: UpdateAction

> **UpdateAction** = \{ `from`: `string`; `ifFails`: [`WithdrawnFallback`](WithdrawnFallback.md) \| `null`; `kind`: `"update"`; `pluginId`: `string`; `to`: [`CatalogVersion`](CatalogVersion.md); \} \| \{ `kind`: `"rollback"`; `pluginId`: `string`; `to`: `string`; `withdrawn`: `string`; \} \| \{ `kind`: `"disable"`; `pluginId`: `string`; `withdrawn`: `string`; \}

One action of an update plan ([planUpdates](../functions/planUpdates.md)), for one installed
connector: `update`, `rollback` or `disable`. How a host carries out an
action (checking the package against `size` and `sha256`, what disabling
means) is not specified.

## Union Members

### Type Literal

\{ `from`: `string`; `ifFails`: [`WithdrawnFallback`](WithdrawnFallback.md) \| `null`; `kind`: `"update"`; `pluginId`: `string`; `to`: [`CatalogVersion`](CatalogVersion.md); \}

Install `to`; `ifFails`: the installed version is withdrawn, and this is the fallback if the installation fails.

***

### Type Literal

\{ `kind`: `"rollback"`; `pluginId`: `string`; `to`: `string`; `withdrawn`: `string`; \}

The installed version is withdrawn: go back to the previous version kept on disk.

***

### Type Literal

\{ `kind`: `"disable"`; `pluginId`: `string`; `withdrawn`: `string`; \}

The installed version is withdrawn and no safe previous version exists: disable the connector.
