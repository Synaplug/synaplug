[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / judgeCompatibility

# Function: judgeCompatibility()

> **judgeCompatibility**(`declared`, `product`): [`CompatibilityVerdict`](../type-aliases/CompatibilityVerdict.md)

The compatibility of a manifest or of a catalog version:
- `protocol` present: its range must cover the protocol version served,
  and it alone decides;
- a host listed in `products` narrows it: its range must cover the host's
  API (also without `protocol`);
- neither `protocol` nor a listed host: refusal `product_not_listed` (the v1.0 rule).

The rules apply in this order, and the first that fails gives the refusal:
1. with `served` = `product.protocol ?? SYNAPLUG_PROTOCOL_API`: if
   `declared.protocol` is present and does not cover `served`,
   `{ reason: 'protocol_not_covered', wanted: declared.protocol, protocol: served }`;
2. if `declared.products` has an entry for `product.id` whose `api` range
   does not cover `product.api`,
   `{ reason: 'api_not_covered', wanted: entry.api, api: product.api }`;
3. if `declared.protocol` is absent and the host is not listed,
   `{ reason: 'product_not_listed' }`.

A `product.api` or `product.protocol` that is not an `x.y.z` version is
never covered.

## Parameters

### declared

The `protocol` and `products` fields of a manifest or of
  a catalog version.

#### products?

`Record`\<`string`, \{ `api`: `string`; \}\>

#### protocol?

`string`

### product

[`ManifestProduct`](../interfaces/ManifestProduct.md)

The description of the host.

## Returns

[`CompatibilityVerdict`](../type-aliases/CompatibilityVerdict.md)

`{ ok: true }`, or `{ ok: false, refusal }` with the first failed
  rule.
