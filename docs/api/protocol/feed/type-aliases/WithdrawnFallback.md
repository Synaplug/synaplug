[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / WithdrawnFallback

# Type Alias: WithdrawnFallback

> **WithdrawnFallback** = \{ `kind`: `"rollback"`; `to`: `string`; \} \| \{ `kind`: `"disable"`; \}

What remains to be done if updating away from a withdrawn version fails:
go back to the previous version kept on disk (`rollback`, `to`), or disable
the connector (`disable`).
