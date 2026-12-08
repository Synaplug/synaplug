[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / publisherOf

# Function: publisherOf()

> **publisherOf**(`pluginId`): `string`

The publisher of an id of the form `<publisher>.<name>`.

## Parameters

### pluginId

`string`

A connector id (`publisherOf('acme.llm')` is `'acme'`).

## Returns

`string`

The part of `pluginId` before its first `.`. The id is assumed to
  contain one: on a string without `.`, the result is the string without
  its last character (`publisherOf('acme')` is `'acm'`). Ids that pass
  [manifestSchema](../variables/manifestSchema.md) always contain a `.`.
