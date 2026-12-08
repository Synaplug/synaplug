[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / CATALOG\_FILE\_NAME

# Variable: CATALOG\_FILE\_NAME

> `const` **CATALOG\_FILE\_NAME**: `"catalog.json"` = `'catalog.json'`

File name of the catalog: `"catalog.json"`.

The catalog's address is supplied by the host, and the catalog is signed
with an Ed25519 key dedicated to connectors. Not enforced by this module:
it never sees a file name.
