[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / PROVIDER\_ERROR\_KINDS

# Variable: PROVIDER\_ERROR\_KINDS

> `const` **PROVIDER\_ERROR\_KINDS**: readonly \[`"RATE_LIMIT"`, `"QUOTA_EXHAUSTED"`, `"CREDIT_EXHAUSTED"`, `"SERVER_ERROR"`, `"CONTEXT_OVERFLOW"`, `"STREAM_INTERRUPTED"`, `"AUTH_ERROR"`, `"INVALID_REQUEST"`, `"NETWORK_ERROR"`, `"TIMEOUT"`, `"MODEL_NOT_FOUND"`, `"UNKNOWN"`\]

Provider error classes (common provider failure classes, plus exhausted credit).

The values of `ProviderErrorData.kind`. Each class is defined by its name
only. For image generation, a moderation refusal has no class of its own:
the connector returns `INVALID_REQUEST` with `providerCode:
'content_policy_violation'`. [connectionStateOfFailure](../functions/connectionStateOfFailure.md) turns a class
into a connection state.
