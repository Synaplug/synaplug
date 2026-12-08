[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / ManifestVerdict

# Type Alias: ManifestVerdict

> **ManifestVerdict** = \{ `families`: `object`[]; `manifest`: [`SynaplugManifest`](SynaplugManifest.md); `ok`: `true`; \} \| \{ `ok`: `false`; `refusal`: [`ManifestRefusal`](ManifestRefusal.md); \}

The result of [readManifest](../functions/readManifest.md): on success, the parsed `manifest` and
the kept `families` (the declarations the host serves at the declared
version, in declaration order); otherwise the [ManifestRefusal](ManifestRefusal.md).
