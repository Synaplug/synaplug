[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / rpcFailure

# Function: rpcFailure()

> **rpcFailure**(`id`, `error`): `object`

Builds a failure response. Does not validate its arguments: in particular,
it does not cut an `error.message` longer than the 4,096 characters that
[rpcErrorSchema](../variables/rpcErrorSchema.md) allows.

## Parameters

### id

`string` \| `number` \| `null`

The id of the request answered, or `null`.

### error

The error object.

#### code

`number` = `...`

The error code: any integer is valid on the wire. The protocol defines
the codes of [RPC\_ERRORS](../variables/RPC_ERRORS.md).

#### data?

`unknown` = `...`

Additional information, any value. Its shape is defined only for
`PROVIDER_ERROR` (a `ProviderErrorData`); for the other codes it carries
no defined meaning. This schema does not check it.

#### message

`string` = `...`

A short description, at most 4,096 characters (Unicode code points). The
protocol does not define its text: a receiver cannot rely on it.

## Returns

`object`

The failure response message.

### error

> **error**: `object`

#### error.code

> **code**: `number`

The error code: any integer is valid on the wire. The protocol defines
the codes of [RPC\_ERRORS](../variables/RPC_ERRORS.md).

#### error.data?

> `optional` **data?**: `unknown`

Additional information, any value. Its shape is defined only for
`PROVIDER_ERROR` (a `ProviderErrorData`); for the other codes it carries
no defined meaning. This schema does not check it.

#### error.message

> **message**: `string`

A short description, at most 4,096 characters (Unicode code points). The
protocol does not define its text: a receiver cannot rely on it.

### id

> **id**: `string` \| `number` \| `null`

### jsonrpc

> **jsonrpc**: `"2.0"` = `JSON_RPC_VERSION`
