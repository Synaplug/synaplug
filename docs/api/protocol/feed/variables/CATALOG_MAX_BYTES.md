[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / CATALOG\_MAX\_BYTES

# Variable: CATALOG\_MAX\_BYTES

> `const` **CATALOG\_MAX\_BYTES**: `number`

Maximum size of a `catalog.json`: 1,048,576 bytes (1 MiB). The host reads
the file as a stream and cuts it off beyond this size.

Not enforced by this module, which only receives an already decoded
document. Whether the same limit applies to a third-party feed, and what
limit applies to a `.sig` file, is not specified.
