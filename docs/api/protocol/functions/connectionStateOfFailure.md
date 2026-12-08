[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / connectionStateOfFailure

# Function: connectionStateOfFailure()

> **connectionStateOfFailure**(`kind`): `"unreachable"` \| `"auth"` \| `"incompatible"`

A failure of `ai.listModels` or `ai.probeModel` that tells the connection
state: a `PROVIDER_ERROR` of class `AUTH_ERROR` (credentials rejected),
`NETWORK_ERROR` or `TIMEOUT` (unreachable), anything else (incompatible);
`providerCode` carries the short detail.

Transient classes such as `RATE_LIMIT` or `SERVER_ERROR` also give
`incompatible`. Whether a host must use this mapping is not specified.

## Parameters

### kind

`"RATE_LIMIT"` \| `"QUOTA_EXHAUSTED"` \| `"CREDIT_EXHAUSTED"` \| `"SERVER_ERROR"` \| `"CONTEXT_OVERFLOW"` \| `"STREAM_INTERRUPTED"` \| `"AUTH_ERROR"` \| `"INVALID_REQUEST"` \| `"NETWORK_ERROR"` \| `"TIMEOUT"` \| `"MODEL_NOT_FOUND"` \| `"UNKNOWN"`

The `kind` of the `ProviderErrorData` of the failure.

## Returns

`"unreachable"` \| `"auth"` \| `"incompatible"`

`auth` for `AUTH_ERROR`, `unreachable` for `NETWORK_ERROR` and
  `TIMEOUT`, `incompatible` for any other class; never `ok`.
