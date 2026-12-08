[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / updateDeclarationSchema

# Variable: updateDeclarationSchema

> `const` **updateDeclarationSchema**: `ZodObject`\<\{ `publicKey`: `ZodString`; `url`: `ZodString`; \}, `$strict`\>

Updates for a THIRD-PARTY connector from an address signed with its own key
(see `thirdPartyUpdates` in `@synaplug/protocol/feed`): `url` of a feed with
the shape of `catalog.json`, and the raw Ed25519 public key (32 bytes,
standard base64 with padding). Optional field; not followed for the
reserved publisher (official connectors follow the catalog):
`readUpdateDeclaration` refuses it with the reason `official_publisher`.
The address is checked separately (`acceptThirdPartyUrl`).

Strict: an unknown field makes the manifest invalid. [readManifest](../functions/readManifest.md)
checks only this shape, so it accepts a declaration that
`readUpdateDeclaration` refuses.
