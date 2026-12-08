[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / UpdateDeclaration

# Type Alias: UpdateDeclaration

> **UpdateDeclaration** = `z.infer`\<*typeof* [`updateDeclarationSchema`](../../variables/updateDeclarationSchema.md)\>

Inferred type of `updateDeclarationSchema`: the optional `updates` field of
a `synaplug/1` manifest.

- `url` (1 to 1,024 characters): a feed in the `catalog.json` format (same
  schema, same expiry and `serial` rules) that lists ONLY this connector.
  Its detached Ed25519 signature over the exact bytes of the feed is at
  `<url>.sig` ([feedSignatureUrl](../functions/feedSignatureUrl.md)). The address is admitted separately
  by [acceptThirdPartyUrl](../functions/acceptThirdPartyUrl.md).
- `publicKey`: the raw 32-byte Ed25519 public key that verifies that
  signature, in standard base64 with padding (44 characters, matching
  `^[A-Za-z0-9+/]{42}[AEIMQUYcgkosw048]=$`, the canonical encoding only).
  It is pinned at first installation ([judgeKeyContinuity](../functions/judgeKeyContinuity.md)).
