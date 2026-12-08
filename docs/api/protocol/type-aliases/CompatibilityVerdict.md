[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / CompatibilityVerdict

# Type Alias: CompatibilityVerdict

> **CompatibilityVerdict** = \{ `ok`: `true`; \} \| \{ `ok`: `false`; `refusal`: `Extract`\<[`ManifestRefusal`](ManifestRefusal.md), \{ `reason`: `"product_not_listed"` \| `"protocol_not_covered"` \| `"api_not_covered"`; \}\>; \}

The result of [judgeCompatibility](../functions/judgeCompatibility.md): `{ ok: true }`, or a refusal that
is one of the [ManifestRefusal](ManifestRefusal.md) variants `product_not_listed`,
`protocol_not_covered` and `api_not_covered`.
