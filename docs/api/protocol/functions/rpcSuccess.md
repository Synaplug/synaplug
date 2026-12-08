[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / rpcSuccess

# Function: rpcSuccess()

> **rpcSuccess**(`id`, `result`): `object`

Builds a success response. Does not validate its arguments.

## Parameters

### id

`string` \| `number`

The id of the request answered.

### result

`unknown`

The result; `undefined` becomes `null`, so that the
  `result` member is always present.

## Returns

`object`

The success response message.

### id

> **id**: `string` \| `number`

### jsonrpc

> **jsonrpc**: `"2.0"` = `JSON_RPC_VERSION`

### result

> **result**: \{ \} \| `null`
