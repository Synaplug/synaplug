[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / NOTIFICATION\_SCHEMAS

# Variable: NOTIFICATION\_SCHEMAS

> `const` **NOTIFICATION\_SCHEMAS**: `object`

The params schema of every notification, by method. The reference peer
checks every incoming notification against this table, but not the
notifications it sends.

## Type Declaration

### $/cancelRequest

> `readonly` **$/cancelRequest**: `ZodObject`\<\{ `id`: `ZodUnion`\<readonly \[`ZodNumber`, `ZodString`\]\>; \}, `$strip`\> = `cancelRequestParamsSchema`

### $/progress

> `readonly` **$/progress**: `ZodObject`\<\{ `fraction`: `ZodOptional`\<`ZodNumber`\>; `id`: `ZodUnion`\<readonly \[`ZodNumber`, `ZodString`\]\>; `message`: `ZodOptional`\<`ZodString`\>; \}, `$strip`\> = `progressParamsSchema`

#### ai.delta

> `readonly` **ai.delta**: `ZodObject`\<\{ `id`: `ZodUnion`\<readonly \[`ZodNumber`, `ZodString`\]\>; `text`: `ZodString`; `type`: `ZodEnum`\<\{ `delta`: `"delta"`; `thinking`: `"thinking"`; \}\>; \}, `$strip`\> = `deltaParamsSchema`

#### connections.changed

> `readonly` **connections.changed**: `ZodObject`\<\{ `connections`: `ZodArray`\<`ZodObject`\<\{ `id`: `ZodString`; `name`: `ZodString`; `secretsSet`: `ZodArray`\<`ZodString`\>; `settings`: `ZodRecord`\<`ZodString`, `ZodUnion`\<readonly \[`ZodString`, `ZodNumber`, `ZodBoolean`\]\>\>; \}, `$strip`\>\>; \}, `$strip`\> = `connectionsChangedParamsSchema`

#### host.log

> `readonly` **host.log**: `ZodObject`\<\{ `code`: `ZodString`; `fields`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodUnion`\<readonly \[`ZodString`, `ZodNumber`, `ZodBoolean`, `ZodNull`\]\>\>\>; `level`: `ZodEnum`\<\{ `debug`: `"debug"`; `error`: `"error"`; `info`: `"info"`; `warn`: `"warn"`; \}\>; `message`: `ZodOptional`\<`ZodString`\>; \}, `$strip`\> = `hostLogParamsSchema`

#### host.netlog

> `readonly` **host.netlog**: `ZodObject`\<\{ `allowed`: `ZodBoolean`; `api`: `ZodLiteral`\<`"fetch"`\>; `method`: `ZodString`; `url`: `ZodString`; \}, `$strip`\> = `hostNetlogParamsSchema`
