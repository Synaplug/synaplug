[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / CORE\_NOTIFICATIONS

# Variable: CORE\_NOTIFICATIONS

> `const` **CORE\_NOTIFICATIONS**: readonly \[`"connections.changed"`, `"$/cancelRequest"`\]

Notifications from the host to the connector (no response).

A connector's [RpcPeer](../classes/RpcPeer.md) accepts them (`accepts.notifications`). Each
one has its params schema in [NOTIFICATION\_SCHEMAS](NOTIFICATION_SCHEMAS.md). The reference
peer also sends `$/cancelRequest` from the connector to the host, although
it is listed here only.
