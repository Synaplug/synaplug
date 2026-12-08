[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / capabilitySourcesOf

# Function: capabilitySourcesOf()

> **capabilitySourcesOf**(`carrier`): [`CapabilitySources`](../type-aliases/CapabilitySources.md)

The merged origins, from what a message carries (`sources` and `extraSources`; `sources` wins).

For each field of [SOURCED\_CAPABILITY\_FIELDS](../variables/SOURCED_CAPABILITY_FIELDS.md), it takes
`sources[field]`, or else `extraSources[field]`; every other key is
dropped. It also reads a v1 field from `extraSources` when `sources` does
not name it.

## Parameters

### carrier

A model entry, a [CoreCapabilities](../type-aliases/CoreCapabilities.md) or any object
  with optional `sources` and `extraSources`.

#### extraSources?

`Record`\<`string`, `"default"` \| `"declared"` \| `"detected"` \| `"manual"`\>

#### sources?

`Partial`\<`Record`\<`string`, `"default"` \| `"declared"` \| `"detected"` \| `"manual"`\>\>

## Returns

[`CapabilitySources`](../type-aliases/CapabilitySources.md)

The in-memory view of the origins; a field with no origin is
  absent.
