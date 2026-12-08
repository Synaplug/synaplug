[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / connectionDraftSchema

# Variable: connectionDraftSchema

> `const` **connectionDraftSchema**: `ZodObject`\<\{ `name`: `ZodString`; `secrets`: `ZodRecord`\<`ZodString`, `ZodNullable`\<`ZodString`\>\>; `settings`: `ZodRecord`\<`ZodString`, `ZodUnion`\<readonly \[`ZodString`, `ZodNumber`, `ZodBoolean`\]\>\>; \}, `$strip`\>

A connection as ENTERED, not yet saved (a "Test" action before saving): its
non-secret fields and its secrets, supplied for this single call only.
`connectionId` is then the id of the connection being edited, or an
identifier generated for the test.

The number of entries in `settings` and `secrets` is not bounded.
