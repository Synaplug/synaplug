[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / CatalogReading

# Type Alias: CatalogReading

> **CatalogReading** = \{ `catalog`: [`PluginCatalog`](PluginCatalog.md); `ok`: `true`; \} \| \{ `issues`: `string`[]; `ok`: `false`; \}

The result of [readCatalog](../functions/readCatalog.md): the catalog, or at most 20 issues, each
formatted as `<path>: <message>`, where `<path>` is the dotted path of the
offending value (for example `plugins.0.versions.1.version`) or `(root)`.
The text of the messages comes from the schema library and is not part of
the format.
