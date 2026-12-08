[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / PLUGIN\_REQUESTS

# Variable: PLUGIN\_REQUESTS

> `const` **PLUGIN\_REQUESTS**: readonly \[`"host.secrets.get"`, `"host.secrets.set"`, `"host.oauth.authorize"`\]

Calls from the connector to the host.

In the code, "plugin" names the connector. A host's [RpcPeer](../classes/RpcPeer.md) accepts
these requests (`accepts.requests`), and serves one only once a handler is
registered for it. `host.oauth.authorize` is reserved: nothing in this
package serves it.
