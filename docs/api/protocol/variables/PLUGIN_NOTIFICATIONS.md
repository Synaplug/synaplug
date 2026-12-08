[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / PLUGIN\_NOTIFICATIONS

# Variable: PLUGIN\_NOTIFICATIONS

> `const` **PLUGIN\_NOTIFICATIONS**: readonly \[`"ai.delta"`, `"$/progress"`, `"host.log"`, `"host.netlog"`\]

Notifications from the connector to the host.

A host's [RpcPeer](../classes/RpcPeer.md) accepts them (`accepts.notifications`). Each one has
its params schema in [NOTIFICATION\_SCHEMAS](NOTIFICATION_SCHEMAS.md).
