[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / KeyContinuity

# Type Alias: KeyContinuity

> **KeyContinuity** = \{ `next`: [`UpdateDeclaration`](UpdateDeclaration.md) \| `null`; `ok`: `true`; \} \| \{ `ok`: `false`; `reason`: `"key_changed"` \| `"declaration_invalid"`; \}

The result of [judgeKeyContinuity](../functions/judgeKeyContinuity.md): accepted, with the new
declaration (`null` when the new package declares none, so further updates
stop), or refused with `key_changed` or `declaration_invalid`.
