[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / providerErrorDataSchema

# Variable: providerErrorDataSchema

> `const` **providerErrorDataSchema**: `ZodObject`\<\{ `body`: `ZodOptional`\<`ZodString`\>; `headers`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodString`\>\>; `kind`: `ZodEnum`\<\{ `AUTH_ERROR`: `"AUTH_ERROR"`; `CONTEXT_OVERFLOW`: `"CONTEXT_OVERFLOW"`; `CREDIT_EXHAUSTED`: `"CREDIT_EXHAUSTED"`; `INVALID_REQUEST`: `"INVALID_REQUEST"`; `MODEL_NOT_FOUND`: `"MODEL_NOT_FOUND"`; `NETWORK_ERROR`: `"NETWORK_ERROR"`; `QUOTA_EXHAUSTED`: `"QUOTA_EXHAUSTED"`; `RATE_LIMIT`: `"RATE_LIMIT"`; `SERVER_ERROR`: `"SERVER_ERROR"`; `STREAM_INTERRUPTED`: `"STREAM_INTERRUPTED"`; `TIMEOUT`: `"TIMEOUT"`; `UNKNOWN`: `"UNKNOWN"`; \}\>; `providerCode`: `ZodOptional`\<`ZodString`\>; `retryAfterMs`: `ZodOptional`\<`ZodNumber`\>; `status`: `ZodOptional`\<`ZodNumber`\>; \}, `$strip`\>

The `data` of a JSON-RPC error of code `PROVIDER_ERROR`: the provider
refused the call or failed. The reference peer does not validate `data`
against this schema.
