[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / pingResultSchema

# Variable: pingResultSchema

> `const` **pingResultSchema**: `ZodObject`\<\{ `ok`: `ZodLiteral`\<`true`\>; \}, `$strip`\>

The result of `$/ping` (whose params must be omitted): `{ "ok": true }`,
where `ok` is always the literal `true`.
