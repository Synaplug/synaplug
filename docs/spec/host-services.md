# Host services

This page specifies the requests a connector sends to its host:
`host.secrets.get` and `host.secrets.set`, which read and write the secret
fields of a connection, and `host.oauth.authorize`, which the protocol
reserves but does not serve yet. Secret values travel only through these
requests: they never appear in the view of a connection.

Source: [`protocol.ts`](../../packages/protocol/src/protocol.ts),
[`jsonRpc.ts`](../../packages/protocol/src/jsonRpc.ts),
[`rpcPeer.ts`](../../packages/protocol/src/rpcPeer.ts),
[`manifest.ts`](../../packages/protocol/src/manifest.ts),
[`permissions.ts`](../../packages/protocol/src/permissions.ts)

## Overview

The code calls the host "core" and the connector "plugin". The requests of
this page form `PLUGIN_REQUESTS`, the only requests that go from the
connector to the host (type `PluginRequestMethod`):

| Method                 | Params                       | Result                   | Status in 1.1   |
| ---------------------- | ---------------------------- | ------------------------ | --------------- |
| `host.secrets.get`     | `secretsGetParamsSchema`     | `secretsGetResultSchema` | served by hosts |
| `host.secrets.set`     | `secretsSetParamsSchema`     | `null`                   | served by hosts |
| `host.oauth.authorize` | `oauthAuthorizeParamsSchema` | `null`                   | reserved        |

The three methods are present, with the same schemas, in the frozen copies of
protocol 1.0 and 1.1. A host peer accepts them (`accepts.requests` set to
`PLUGIN_REQUESTS`), but the reference peer serves a method only once the host
has registered a handler for it with `RpcPeer.handle`; until then it answers
`METHOD_NOT_FOUND` (`method not served: <method>`).

Field tables follow the conventions of
[Lifecycle and base messages](./lifecycle.md#conventions-of-the-field-tables):
no field has a default value, lengths are counted in characters (Unicode code
points), and unknown fields are dropped.

### Errors

The errors common to every request are listed on
[Lifecycle and base messages](./lifecycle.md#validation-and-errors-common-to-every-request).
Two codes of `RPC_ERRORS` exist for the `host.*` requests:

| Code                       | Meaning given by `jsonRpc.ts`                                                   |
| -------------------------- | ------------------------------------------------------------------------------- |
| `HOST_REFUSED` (−32002)    | "A `host.*` request refused by the host (a secret of another connection, etc.)" |
| `NOT_IMPLEMENTED` (−32003) | "A method reserved by the protocol but not served yet (e.g. OAuth)"             |

A host refuses a request by throwing an `RpcCallError` with one of these codes
from its handler; the reference peer relays the code, message and `data`
unchanged.

> **Unspecified.** The cases in which a host must refuse are not listed
> beyond the example above. `HOST_REFUSED` carries no defined `data`.

> **Known limitation.** When a connector aborts one of these requests, its
> reference peer sends `$/cancelRequest` to the host, a notification listed
> for the host-to-connector direction only. A host peer configured with
> `PLUGIN_NOTIFICATIONS` reports it as a protocol error. See
> [`$/cancelRequest`](./lifecycle.md#cancelrequest).

## Secrets and the connection view

A connector's manifest declares its connection fields in
`connection.fields` (see
[Connector manifest](./manifest.md#connection-settings-and-secrets)); a field of
`type: "secret"` holds a secret value. The host keeps these values. In the
[connection view](./lifecycle.md#the-connection-view) that `initialize` and
`connections.changed` carry, the secret values never appear: `settings` holds
the non-secret fields only, and `secretsSet` lists the **names** of the
secret fields for which the host has a stored value. A connector that needs a
value asks for it with `host.secrets.get`.

The environment is not a channel for secrets either: the manifest's
`permissions.env` refuses any variable whose name suggests a secret (one that
contains `KEY`, `TOKEN`, `SECRET`, `PASSWORD`, `PASSWD`, `CREDENTIAL` or
`AUTH`; `envNameRefusal` returns `secret_like`). In the words of
`permissions.ts`, "a connector receives its secrets through `host.secrets`,
never through the machine's environment". See
[Permissions](./permissions.md#environment-variables).

One family request carries secret values from the host to the connector: the
optional `draft` of `ai.testConnection` (`connectionDraftSchema`), a
connection as entered and not yet saved, whose `secrets` are "supplied for
this single call only" (see [Models](./models.md)).

A secret value is a string of at most 65,536 characters
(`PROTOCOL_LIMITS.secretChars`).

## `host.secrets.get`

| Direction         | Kind    | Params                   | Result                   |
| ----------------- | ------- | ------------------------ | ------------------------ |
| connector to host | request | `secretsGetParamsSchema` | `secretsGetResultSchema` |

Reads the stored value of one secret field of one connection.

Params:

| Field          | Type   | Required | Constraints and meaning                                                         |
| -------------- | ------ | -------- | ------------------------------------------------------------------------------- |
| `connectionId` | string | yes      | 1 to 256 characters (`PROTOCOL_LIMITS.idChars`). The `id` of a connection view. |
| `field`        | string | yes      | 1 to 64 characters. The `id` of a connection field.                             |

Result:

| Field   | Type           | Required | Constraints                            |
| ------- | -------------- | -------- | -------------------------------------- |
| `value` | string or null | yes      | A string of at most 65,536 characters. |

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "host.secrets.get",
  "params": { "connectionId": "conn-1", "field": "apiKey" }
}
```

```json
{ "jsonrpc": "2.0", "id": 1, "result": { "value": "test-key-0000" } }
```

A request the host refuses:

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "host.secrets.get",
  "params": { "connectionId": "conn-2", "field": "apiKey" }
}
```

```json
{ "jsonrpc": "2.0", "id": 2, "error": { "code": -32002, "message": "refused" } }
```

> **Unspecified.** When the host answers `{ "value": null }` rather than an
> error (no stored value, a field that is not a secret, a field the manifest
> does not declare) is not defined, nor whether `field` must name a field of
> type `secret`, nor which connections a connector may read (the code's only
> example of a refusal is "a secret of another connection").

## `host.secrets.set`

| Direction         | Kind    | Params                   | Result |
| ----------------- | ------- | ------------------------ | ------ |
| connector to host | request | `secretsSetParamsSchema` | `null` |

Writes the value of one secret field of one connection.

Params:

| Field          | Type           | Required | Constraints and meaning                                                                                     |
| -------------- | -------------- | -------- | ----------------------------------------------------------------------------------------------------------- |
| `connectionId` | string         | yes      | 1 to 256 characters. The `id` of a connection view.                                                         |
| `field`        | string         | yes      | 1 to 64 characters. The `id` of a connection field.                                                         |
| `value`        | string or null | yes      | A string of at most 65,536 characters, or `null`. The field is required: `null` must be written explicitly. |

The result MUST be `null`.

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "host.secrets.set",
  "params": { "connectionId": "conn-1", "field": "refreshToken", "value": "test-refresh-0000" }
}
```

```json
{ "jsonrpc": "2.0", "id": 3, "result": null }
```

With `value: null`:

```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "method": "host.secrets.set",
  "params": { "connectionId": "conn-1", "field": "refreshToken", "value": null }
}
```

```json
{ "jsonrpc": "2.0", "id": 4, "result": null }
```

A value longer than 65,536 characters fails the params schema: the
connector's reference peer refuses the call locally with `INVALID_PARAMS` and
sends nothing.

> **Unspecified.** The meaning of `value: null` is not stated in the code:
> the schema accepts it, and nothing says whether it erases the stored value,
> nor how `secretsSet` then changes. Also undefined: whether `field` must be a
> declared field of type `secret`, whether the host sends
> `connections.changed` after a write, and whether the host may refuse a write
> (with `HOST_REFUSED` or otherwise).

## `host.oauth.authorize`

| Direction         | Kind    | Params                       | Result |
| ----------------- | ------- | ---------------------------- | ------ |
| connector to host | request | `oauthAuthorizeParamsSchema` | `null` |

This method is **reserved**. What the code does with it:

- it is listed in `PLUGIN_REQUESTS` and has schemas in `REQUEST_SCHEMAS`,
  frozen in protocol 1.0 and 1.1, so its params and result are part of the
  wire contract and are validated like those of any request;
- `RPC_ERRORS.NOT_IMPLEMENTED` (−32003) is described as "a method reserved by
  the protocol but not served yet (e.g. OAuth)";
- the manifest's `permissions.oauth` is a required boolean, described in
  `permissions.ts` as "reserved for a later version" (see
  [Permissions](./permissions.md#oauth-and-storage));
- nothing in this package serves it or emits `NOT_IMPLEMENTED`. With the
  reference peer, a host that registers no handler answers
  `METHOD_NOT_FOUND` (−32601, `method not served: host.oauth.authorize`).

Params:

| Field          | Type            | Required | Constraints                                    |
| -------------- | --------------- | -------- | ---------------------------------------------- |
| `authorizeUrl` | string          | yes      | At most 2,048 characters.                      |
| `tokenUrl`     | string          | yes      | At most 2,048 characters.                      |
| `clientId`     | string          | yes      | At most 512 characters.                        |
| `scopes`       | array of string | yes      | At most 64 items, each at most 256 characters. |
| `redirect`     | string          | yes      | Constant `loopback`.                           |

The result MUST be `null`.

```json
{
  "jsonrpc": "2.0",
  "id": 5,
  "method": "host.oauth.authorize",
  "params": {
    "authorizeUrl": "https://auth.example.org/authorize",
    "tokenUrl": "https://auth.example.org/token",
    "clientId": "acme-llm",
    "scopes": ["models.read"],
    "redirect": "loopback"
  }
}
```

The answer of a reference host peer with no handler for the method:

```json
{
  "jsonrpc": "2.0",
  "id": 5,
  "error": { "code": -32601, "message": "method not served: host.oauth.authorize" }
}
```

> **Unspecified.** The authorization flow is not defined: how the host uses
> the URLs, what `loopback` implies, where the obtained tokens are stored and
> how the connector reads them (the result is `null` and carries no token),
> how `permissions.oauth` gates the method, and whether a host that does not
> serve it should answer `NOT_IMPLEMENTED` rather than `METHOD_NOT_FOUND`.

> **Known limitation.** The URLs are plain strings: the schema checks
> neither their form nor their scheme, and accepts empty values for
> `authorizeUrl`, `tokenUrl` and `clientId`.
