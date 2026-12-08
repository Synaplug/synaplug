[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / RequestHandler

# Type Alias: RequestHandler\<M\>

> **RequestHandler**\<`M`\> = (`params`, `context`) => `Promise`\<[`ResultOf`](ResultOf.md)\<`M`\>\> \| [`ResultOf`](ResultOf.md)\<`M`\>

The handler of a request method, registered with [RpcPeer.handle](../classes/RpcPeer.md#handle).

It receives the parsed `params` (unknown members removed), and a context
with the `signal` of the request, aborted by `$/cancelRequest` or by
[RpcPeer.close](../classes/RpcPeer.md#close), and the request `id`, which the notifications that
refer to the request (`ai.delta`, `$/progress`) carry. It returns the
result of the method, or a promise of it; `undefined` is sent as `null`.
The result is checked against the method's result schema before it is
sent. To fail with a chosen code, it throws an [RpcCallError](../classes/RpcCallError.md).

## Type Parameters

### M

`M` *extends* [`RequestMethod`](RequestMethod.md)

## Parameters

### params

[`ParamsOf`](ParamsOf.md)\<`M`\>

### context

#### id

[`RpcId`](RpcId.md)

#### signal

`AbortSignal`

## Returns

`Promise`\<[`ResultOf`](ResultOf.md)\<`M`\>\> \| [`ResultOf`](ResultOf.md)\<`M`\>
