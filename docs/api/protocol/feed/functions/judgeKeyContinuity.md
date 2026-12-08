[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / judgeKeyContinuity

# Function: judgeKeyContinuity()

> **judgeKeyContinuity**(`pinned`, `nextManifest`, `options`): [`KeyContinuity`](../type-aliases/KeyContinuity.md)

Does an update package keep the pinned key? Same key: yes (its URL may
change); no declaration any more: yes, and further updates stop; a
different key or an unreadable declaration: refused.

The key is pinned at first installation: it is the key of the installed
manifest, and only a reinstallation changes it. Keys are compared as
strings; the canonical base64 pattern makes this the same as comparing the
32 bytes. What counts as a reinstallation, and whether the host replaces
its stored URL with `next.url`, is not specified.

## Parameters

### pinned

The declaration of the installed manifest.

#### publicKey

`string` = `...`

The raw 32-byte Ed25519 public key that signs the feed, in standard base64
with padding (44 characters): pattern
`^[A-Za-z0-9+/]{42}[AEIMQUYcgkosw048]=$`.

#### url

`string` = `...`

The address of the update feed: 1 to 1,024 characters (Unicode code
points). Its detached signature is at `<url>.sig`.

### nextManifest

`unknown`

The manifest of the update package, raw or already
  read; its declaration is read with [readUpdateDeclaration](readUpdateDeclaration.md).

### options

`allowLoopback`: whether an http URL on the loopback
  interface is accepted (test setups only).

#### allowLoopback

`boolean`

## Returns

[`KeyContinuity`](../type-aliases/KeyContinuity.md)

`{ ok: true, next: null }` when the new manifest declares nothing;
  `{ ok: false, reason: 'declaration_invalid' }` when its declaration is
  `invalid`, whatever the reason; `{ ok: false, reason: 'key_changed' }`
  when it declares a different `publicKey`; `{ ok: true, next }` when it
  declares the same key, even with another `url`.
