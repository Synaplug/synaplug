[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / readManifest

# Function: readManifest()

> **readManifest**(`raw`, `product`): [`ManifestVerdict`](../type-aliases/ManifestVerdict.md)

Reads a manifest and checks that it serves this host (`judgeCompatibility`:
protocol range, then listed host), that it declares at least one known
family, and that its entry point is listed in `files`. Unknown families are
ignored.

The checks run in this order and stop at the first refusal:
1. `raw` matches [manifestSchema](../variables/manifestSchema.md), otherwise `invalid` (at most 20
   issues);
2. [judgeCompatibility](judgeCompatibility.md): `protocol_not_covered`, `api_not_covered`
   or `product_not_listed`;
3. at least one capability is served by the host at exactly its version
   (`product.families[family] === version`), otherwise `no_known_family`;
4. no two `files` paths are equal after `toLowerCase()`, otherwise
   `duplicate_file` with the later path;
5. `entry.main` equals, case-sensitively, the `path` of an item of `files`,
   otherwise `entry_not_listed`.

It does not check the `updates` declaration beyond its shape, nor that
`publisher.id` equals [publisherOf](publisherOf.md)`(id)`.

## Parameters

### raw

`unknown`

The decoded manifest (the result of `JSON.parse`).

### product

[`ManifestProduct`](../interfaces/ManifestProduct.md)

The description of the host that judges the manifest.

## Returns

[`ManifestVerdict`](../type-aliases/ManifestVerdict.md)

`{ ok: true, manifest, families }` with the parsed manifest and the
  kept family declarations, in declaration order (a repeated declaration
  appears twice); otherwise `{ ok: false, refusal }`.
