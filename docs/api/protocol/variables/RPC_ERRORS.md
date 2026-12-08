[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / RPC\_ERRORS

# Variable: RPC\_ERRORS

> `const` **RPC\_ERRORS**: `object`

Error codes: those of JSON-RPC 2.0, plus the protocol's own.

Any integer is valid as `error.code` on the wire ([rpcErrorSchema](rpcErrorSchema.md));
these are the codes the protocol defines. Only `code` (and, for
`PROVIDER_ERROR`, `data`) carries meaning: the text of `error.message` is
not defined by the protocol.

The reference peer ([RpcPeer](../classes/RpcPeer.md)) sends `METHOD_NOT_FOUND`,
`INVALID_PARAMS`, `INTERNAL_ERROR` and `REQUEST_CANCELLED` on its own. It
sends `PROVIDER_ERROR`, `HOST_REFUSED` and `NOT_IMPLEMENTED`, like any other
code, only when a handler throws an [RpcCallError](../classes/RpcCallError.md) with that code,
including one received from a nested `request` call, which it relays
unchanged. It never sends `PARSE_ERROR` or `INVALID_REQUEST` in answer to an
invalid message.

## Type Declaration

### HOST\_REFUSED

> `readonly` **HOST\_REFUSED**: `-32002` = `-32002`

A `host.*` request refused by the host (a secret of another connection, etc.).

Code `-32002`. The cases in which a host must refuse are not listed beyond
this example, and `data` has no defined shape.

### INTERNAL\_ERROR

> `readonly` **INTERNAL\_ERROR**: `-32603` = `-32603`

`-32603`: the receiver failed while serving the request, or its handler
returned a result that does not match the method's result schema. The
reference peer also uses it to reject a local call when the peer is
closed or when `send` throws.

### INVALID\_PARAMS

> `readonly` **INVALID\_PARAMS**: `-32602` = `-32602`

`-32602`: the `params` do not match the method's schema. The reference
peer also uses it to reject, locally and without sending anything, an
outgoing request whose params do not match.

### INVALID\_REQUEST

> `readonly` **INVALID\_REQUEST**: `-32600` = `-32600`

`-32600`, from JSON-RPC 2.0: the message is not a valid request. The
reference peer never sends it in answer to an invalid message; it uses it
to reject a local call whose received result does not match the method's
result schema.

### METHOD\_NOT\_FOUND

> `readonly` **METHOD\_NOT\_FOUND**: `-32601` = `-32601`

`-32601`: the receiver does not serve this method, either because it is
not one the receiver accepts or because no handler is registered for it.

### NOT\_IMPLEMENTED

> `readonly` **NOT\_IMPLEMENTED**: `-32003` = `-32003`

A method reserved by the protocol but not served yet (e.g. OAuth).

Code `-32003`, meant for `host.oauth.authorize`. Nothing in this package
emits it.

### PARSE\_ERROR

> `readonly` **PARSE\_ERROR**: `-32700` = `-32700`

`-32700`, from JSON-RPC 2.0: the message could not be parsed. The
reference peer, which receives already decoded values, never sends it in
answer to an invalid message.

### PROVIDER\_ERROR

> `readonly` **PROVIDER\_ERROR**: `-32001` = `-32001`

The provider refused or failed: `data` carries a `ProviderErrorData`.

Code `-32001`. `ProviderErrorData` is defined by
[providerErrorDataSchema](providerErrorDataSchema.md); this is the only code for which the
protocol defines the shape of `data`.

### REQUEST\_CANCELLED

> `readonly` **REQUEST\_CANCELLED**: `-32800` = `-32800`

The call was cancelled by `$/cancelRequest` (as in the Language Server Protocol).

Code `-32800`. The reference peer also uses it to reject a local call
whose `AbortSignal` was aborted.
