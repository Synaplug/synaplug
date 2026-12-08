[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / NotificationHandler

# Type Alias: NotificationHandler\<M\>

> **NotificationHandler**\<`M`\> = (`params`) => `void`

The handler of a notification method, registered with [RpcPeer.on](../classes/RpcPeer.md#on).
It receives the parsed `params` (unknown members removed) and returns
nothing.

## Type Parameters

### M

`M` *extends* [`NotificationMethod`](NotificationMethod.md)

## Parameters

### params

[`NotificationParamsOf`](NotificationParamsOf.md)\<`M`\>

## Returns

`void`
