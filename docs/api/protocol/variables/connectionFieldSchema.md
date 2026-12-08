[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / connectionFieldSchema

# Variable: connectionFieldSchema

> `const` **connectionFieldSchema**: `ZodObject`\<\{ `default`: `ZodOptional`\<`ZodUnion`\<readonly \[`ZodString`, `ZodNumber`, `ZodBoolean`\]\>\>; `id`: `ZodString`; `label`: `ZodRecord`\<`ZodString`, `ZodString`\>; `required`: `ZodBoolean`; `type`: `ZodEnum`\<\{ `boolean`: `"boolean"`; `number`: `"number"`; `secret`: `"secret"`; `text`: `"text"`; `url`: `"url"`; \}\>; \}, `$strict`\>

One setting or secret of a connection, an item of `connection.fields`
(strict: an unknown field makes the manifest invalid).

The connector sees the values of the non-secret fields in the `settings` of
its connection, and the names of the secret fields that have a stored value
in `secretsSet`; it reads and writes secret values with `host.secrets.get`
and `host.secrets.set`.

The schema does not check that `default` matches `type`, and the manifest
does not refuse two fields with the same `id`.
