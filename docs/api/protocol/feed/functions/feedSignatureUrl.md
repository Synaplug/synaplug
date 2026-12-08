[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / feedSignatureUrl

# Function: feedSignatureUrl()

> **feedSignatureUrl**(`feedUrl`): `string`

The URL of a third-party feed's signature.

The detached Ed25519 signature is computed over the exact bytes of the
feed and verified with the declared `publicKey`; verifying it is the
host's job. The encoding of the `.sig` file is not specified.

## Parameters

### feedUrl

`string`

The feed URL, as declared in `updates.url`.

## Returns

`string`

The feed URL followed by `.sig`.
