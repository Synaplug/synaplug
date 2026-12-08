[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / ManifestRefusal

# Type Alias: ManifestRefusal

> **ManifestRefusal** = \{ `issues`: `string`[]; `reason`: `"invalid"`; \} \| \{ `reason`: `"product_not_listed"`; \} \| \{ `protocol`: `string`; `reason`: `"protocol_not_covered"`; `wanted`: `string`; \} \| \{ `api`: `string`; `reason`: `"api_not_covered"`; `wanted`: `string`; \} \| \{ `reason`: `"no_known_family"`; \} \| \{ `reason`: `"entry_not_listed"`; \} \| \{ `path`: `string`; `reason`: `"duplicate_file"`; \}

Why [readManifest](../functions/readManifest.md) refuses a manifest:
- `invalid`: the manifest does not match [manifestSchema](../variables/manifestSchema.md); `issues`
  holds at most 20 entries of the form `<path>: <message>`, where `<path>`
  is the dotted path of the faulty value or `(root)`;
- `product_not_listed`: no `protocol`, and the host is not listed in
  `products`;
- `protocol_not_covered`: the `protocol` range (`wanted`) does not cover
  the protocol version the host serves (`protocol`);
- `api_not_covered`: the host's range in `products` (`wanted`) does not
  cover the host's API version (`api`);
- `no_known_family`: no declared family is served by the host at the
  declared version;
- `entry_not_listed`: `entry.main` is not the `path` of an item of `files`;
- `duplicate_file`: two `files` paths are equal ignoring case; `path` is
  the later one, as written.
