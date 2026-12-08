[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / CATALOG\_SIGNATURE\_FILE\_NAME

# Variable: CATALOG\_SIGNATURE\_FILE\_NAME

> `const` **CATALOG\_SIGNATURE\_FILE\_NAME**: `"catalog.json.sig"` = `'catalog.json.sig'`

File name of the catalog's detached Ed25519 signature: `"catalog.json.sig"`.

The signature is computed over, and verified against, the exact bytes of
`catalog.json` before any parsing. Verifying it is the host's job; the
encoding of the `.sig` file is not specified. Not enforced by this module.
