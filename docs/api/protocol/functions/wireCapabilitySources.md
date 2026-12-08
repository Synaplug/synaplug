[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / wireCapabilitySources

# Function: wireCapabilitySources()

> **wireCapabilitySources**(`all`): `object`

The origins split for the wire: v1 keys in `sources`, other known keys in `extraSources`, unknown keys dropped.

Keys of [SOURCED\_CAPABILITY\_FIELDS\_V1](../variables/SOURCED_CAPABILITY_FIELDS_V1.md) go to `sources`, the other keys
of [SOURCED\_CAPABILITY\_FIELDS](../variables/SOURCED_CAPABILITY_FIELDS.md) to `extraSources`; unknown keys and
`undefined` values are dropped.

## Parameters

### all

`Partial`\<`Record`\<`string`, [`CapabilitySource`](../type-aliases/CapabilitySource.md)\>\>

The origins of any fields, for example a [CapabilitySources](../type-aliases/CapabilitySources.md).

## Returns

`object`

`sources`, always present (possibly empty), and `extraSources`,
  present only when it has at least one key.

### extraSources?

> `optional` **extraSources?**: `Record`\<`string`, `"default"` \| `"declared"` \| `"detected"` \| `"manual"`\>

### sources

> **sources**: `z.infer`\<*typeof* [`capabilitySourcesSchema`](../variables/capabilitySourcesSchema.md)\>
