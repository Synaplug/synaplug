[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / hostNetlogParamsSchema

# Variable: hostNetlogParamsSchema

> `const` **hostNetlogParamsSchema**: `ZodObject`\<\{ `allowed`: `ZodBoolean`; `api`: `ZodLiteral`\<`"fetch"`\>; `method`: `ZodString`; `url`: `ZodString`; \}, `$strip`\>

A network call made by the connector, reported by a connector runtime that
implements a network guard, when the host asks for it (UI testing only,
`SYNAPLUG_NET_GUARD=loopback`): outside the loopback interface, the call is
refused. This guard is a testing aid, not a defence against a malicious
connector.

The params of `host.netlog`. The guard belongs to the connector runtime,
which is not part of this package.
