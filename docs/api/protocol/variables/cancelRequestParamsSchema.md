[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / cancelRequestParamsSchema

# Variable: cancelRequestParamsSchema

> `const` **cancelRequestParamsSchema**: `ZodObject`\<\{ `id`: `ZodUnion`\<readonly \[`ZodNumber`, `ZodString`\]\>; \}, `$strip`\>

The params of `$/cancelRequest`: the request to cancel. On the receiving
side, the reference peer aborts the signal of the request being served with
that id, and ignores an id that matches none.
