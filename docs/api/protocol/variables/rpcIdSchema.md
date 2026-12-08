[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / rpcIdSchema

# Variable: rpcIdSchema

> `const` **rpcIdSchema**: `ZodUnion`\<readonly \[`ZodNumber`, `ZodString`\]\>

The `id` of a request and of a response: an integer (any safe integer,
negative and zero included, no fractional part) or a string of 1 to 64
characters (Unicode code points).

`null` is not a valid request `id`; only a failure response may carry it
([rpcFailureSchema](rpcFailureSchema.md)). Ids are compared by type and value: the string
`"1"` and the integer `1` are different ids. The two directions have
separate identifier spaces: each peer allocates the ids of the requests it
sends. Whether an id may be reused, or must be unique among the requests in
flight, is not specified.
