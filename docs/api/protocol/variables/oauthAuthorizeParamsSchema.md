[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / oauthAuthorizeParamsSchema

# Variable: oauthAuthorizeParamsSchema

> `const` **oauthAuthorizeParamsSchema**: `ZodObject`\<\{ `authorizeUrl`: `ZodString`; `clientId`: `ZodString`; `redirect`: `ZodLiteral`\<`"loopback"`\>; `scopes`: `ZodArray`\<`ZodString`\>; `tokenUrl`: `ZodString`; \}, `$strip`\>

The params of `host.oauth.authorize` (result `null`). The method is
reserved: its schemas are part of the wire contract, but nothing in this
package serves it, and the authorization flow is not specified. The schema
checks neither the form nor the scheme of the URLs.
