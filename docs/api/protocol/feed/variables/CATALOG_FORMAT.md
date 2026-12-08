[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / CATALOG\_FORMAT

# Variable: CATALOG\_FORMAT

> `const` **CATALOG\_FORMAT**: `1` = `1`

The format this version reads: `1`. [catalogSchema](catalogSchema.md) requires `format`
to equal it. A new shape goes through `format + 1`, which older hosts refuse
without applying anything.
