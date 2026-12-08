[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / rpcRequest

# Function: rpcRequest()

> **rpcRequest**(`id`, `method`, `params?`): `object`

Builds a request. Does not validate its arguments.

## Parameters

### id

`string` \| `number`

The request id.

### method

`string`

The method name.

### params?

`unknown`

The parameters; when `undefined`, the `params` member is
  omitted.

## Returns

The request message.

### id

> **id**: `string` \| `number` = `rpcIdSchema`

Correlates the response with the request ([rpcIdSchema](../variables/rpcIdSchema.md)); never `null`.

### jsonrpc

> **jsonrpc**: `"2.0"`

Protocol marker: the string `"2.0"` ([JSON\_RPC\_VERSION](../variables/JSON_RPC_VERSION.md)).

### method

> **method**: `string`

The method name, 1 to 128 characters (Unicode code points).

### params?

> `optional` **params?**: `unknown`

The parameters, any value at this level: they are checked later against
the schema of the method. Omitted when the method takes none.
