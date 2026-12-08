[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / connectionViewSchema

# Variable: connectionViewSchema

> `const` **connectionViewSchema**: `ZodObject`\<\{ `id`: `ZodString`; `name`: `ZodString`; `secretsSet`: `ZodArray`\<`ZodString`\>; `settings`: `ZodRecord`\<`ZodString`, `ZodUnion`\<readonly \[`ZodString`, `ZodNumber`, `ZodBoolean`\]\>\>; \}, `$strip`\>

A connection as the connector sees it: never its secrets.

Carried by `initialize` and `connections.changed`. The schema does not tie
the `settings` keys or the `secretsSet` names to the fields the manifest
declares, and does not require `secretsSet` items to be unique.
