# The `design.mockup` family

The `design.mockup` family, version 1, connects a host to a mockup provider: a remote design
service, an image generator or a frame importer. The connector talks to the provider (account,
remote project, polling, downloads) and returns raw files; the host composes the prompt, is expected to
validate everything that comes back, and stores the mockup. A connector declares what its provider can do
with the features of its `design.mockup` declaration, which `mockupCapabilitiesOf` reads. This page
describes the capabilities, the nine methods, their outcomes and bounds, and what protocol 1.1 adds
to 1.0.

Source: [`mockup.ts`](../../packages/protocol/src/mockup.ts),
[`protocol.ts`](../../packages/protocol/src/protocol.ts) (`CORE_REQUESTS`, `CONNECTION_STATES`,
`REQUEST_SCHEMAS`), [`manifest.ts`](../../packages/protocol/src/manifest.ts)
(`capabilityDeclarationSchema`), [`jsonRpc.ts`](../../packages/protocol/src/jsonRpc.ts)
(`RPC_ERRORS`), [`rpcPeer.ts`](../../packages/protocol/src/rpcPeer.ts).

In the code, "core" names the host and "plugin" names the connector (`CORE_REQUESTS`,
`MOCKUP_CORE_REQUESTS`). This page uses "host" and "connector".

Related pages: [Connector manifest](manifest.md), [Image generation and editing](images.md),
[Models](models.md), [JSON-RPC envelope](json-rpc.md), [Transport](transport.md),
[Reference peer](reference-peer.md).

## Overview

`MOCKUP_FAMILY` is `design.mockup`. Every method of the family is a request from the host to the
connector: `MOCKUP_CORE_REQUESTS` lists them, all of them are in `CORE_REQUESTS`, and
`MOCKUP_REQUEST_SCHEMAS` (included in `REQUEST_SCHEMAS`) maps each one to its schemas.

| Method                     | Related feature             | Params schema                         | Result schema                      | Since |
| -------------------------- | --------------------------- | ------------------------------------- | ---------------------------------- | ----- |
| `mockup.generate`          | `generate`                  | `mockupGenerateParamsSchema`          | `mockupOutcomeSchema`              | 1.0   |
| `mockup.edit`              | `edit.remote`, `edit.image` | `mockupEditParamsSchema`              | `mockupOutcomeSchema`              | 1.0   |
| `mockup.applyDesignSystem` | `design-system.remote`      | `mockupApplyDesignSystemParamsSchema` | `mockupRefResultSchema`            | 1.0   |
| `mockup.newRemoteProject`  | `remote-project`            | `mockupNewRemoteProjectParamsSchema`  | `mockupRefResultSchema`            | 1.0   |
| `mockup.recover`           | `recover`                   | `mockupRecoverParamsSchema`           | `mockupRecoverResultSchema`        | 1.0   |
| `mockup.openTurn`          | `turn`                      | `mockupOpenTurnParamsSchema`          | `mockupOpenTurnResultSchema`       | 1.1   |
| `mockup.importImage`       | `import-image`              | `mockupImportImageParamsSchema`       | `mockupImportImageResultSchema`    | 1.1   |
| `mockup.testConnection`    | `test-connection`           | `mockupTestConnectionParamsSchema`    | `mockupTestConnectionResultSchema` | 1.1   |
| `mockup.extension`         | `extension:<name>`          | `mockupExtensionParamsSchema`         | `mockupExtensionResultSchema`      | 1.1   |

Division of roles:

- the connector talks to the provider and returns the files of a screen **raw**;
- the host is expected to validate them before any use, as the package documentation describes.
  For an image: the header, 25 MiB, 40 megapixels, decoding, PNG, a thumbnail. For HTML: 5 MiB,
  and that it renders. The host then writes the mockup's folder and its metadata. The package
  performs none of these checks, and a connector cannot assume that a given host performs them.

> **Unspecified.** Only the size bounds are in the schemas. The package does not implement the
> other host checks and does not say how the host reports files that fail them.

> **Unspecified.** Apart from `mockup.extension`, the package does not state that a host calls a
> method only when the related feature is declared; the table gives the feature whose name and
> description match the method. For `mockup.extension`, the rule is explicit: the host calls only
> the declared names.

## Capabilities

### Declaring features

A connector declares the family in its manifest with a capability declaration
(`capabilityDeclarationSchema`: at most 64 features, each at most 64 characters; see
[Families and capabilities](manifest.md#families-and-capabilities)):

```json
{
  "family": "design.mockup",
  "version": 1,
  "features": [
    "output.html",
    "output.image",
    "generate",
    "edit.remote",
    "reference.remote",
    "design-system.remote",
    "remote-project",
    "recover",
    "devices:DESKTOP,MOBILE",
    "pixel-ratio:2",
    "max-duration-ms:720000",
    "turn",
    "test-connection",
    "extension:acme.projects"
  ]
}
```

The package documentation states that the host reads the features back at load time with
`mockupCapabilitiesOf`, and that an inconsistent set gets the family rejected; the host never
guesses. `readManifest` does not do this: it does not interpret `features`, and keeps such a
declaration in the families it returns.

> **Unspecified.** What rejecting the family entails is not defined by the package: for example
> whether the host refuses the connector, or keeps it without the family (and leaves the family
> out of the `families` it sends in `initialize`).

A feature is either a **flag** (no `:`) or a **value** (`<key>:<value>`, split at the first `:`).

Flags:

| Feature                | Sets                          | Meaning                                                                          | Since |
| ---------------------- | ----------------------------- | -------------------------------------------------------------------------------- | ----- |
| `output.html`          | `output.html: true`           | The provider produces HTML code.                                                 | 1.0   |
| `output.image`         | `output.image: true`          | The provider produces images.                                                    | 1.0   |
| `generate`             | `generate: true`              | The provider generates new screens (`mockup.generate`).                          | 1.0   |
| `edit.remote`          | `edit` includes `remote`      | It edits the provider's screen (`mockup.edit`, remote target).                   | 1.0   |
| `edit.image`           | `edit` includes `image`       | It edits from an image sent along with the prompt (`mockup.edit`, image target). | 1.0   |
| `reference.remote`     | `reference` includes `remote` | A new screen can reuse the visual identity of a screen at the provider.          | 1.0   |
| `reference.html`       | `reference` includes `html`   | A new screen can reuse the visual identity of HTML code.                         | 1.0   |
| `reference.image`      | `reference` includes `image`  | A new screen can reuse the visual identity of an image.                          | 1.0   |
| `design-system.remote` | `designSystem: 'remote'`      | The design system is stored at the provider.                                     | 1.0   |
| `design-system.prompt` | `designSystem: 'prompt'`      | The design brief is sent as text, in the prompt.                                 | 1.0   |
| `remote-project`       | `remoteProject: true`         | The provider has remote projects (`mockup.newRemoteProject`).                    | 1.0   |
| `recover`              | `recover: true`               | The provider can read a screen back (`mockup.recover`).                          | 1.0   |
| `turn`                 | `turn: true`                  | The provider opens a host turn itself (`mockup.openTurn`).                       | 1.1   |
| `import-image`         | `importImage: true`           | It imports an image as a screen on its side (`mockup.importImage`).              | 1.1   |
| `test-connection`      | `testConnection: true`        | It tests its connection (`mockup.testConnection`).                               | 1.1   |

Values:

| Feature               | Sets            | Value                                                                                                                  | Default                                   | Since |
| --------------------- | --------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ----- |
| `devices:<list>`      | `devices`       | Comma-separated values of `MOCKUP_DEVICES`; duplicates removed, first occurrence order kept.                           | `DESKTOP`, `MOBILE`, `TABLET`, `AGNOSTIC` | 1.0   |
| `pixel-ratio:<n>`     | `pixelRatio`    | An integer from 1 to 4.                                                                                                | 1                                         | 1.0   |
| `max-duration-ms:<n>` | `maxDurationMs` | An integer of at least 1,000; a value above 900,000 (15 minutes, `MOCKUP_LIMITS.maxDurationMs`) is lowered to 900,000. | 300,000 (5 minutes)                       | 1.0   |
| `extension:<name>`    | `extensions`    | A name matching `MOCKUP_EXTENSION_NAME`; one feature per operation; duplicates ignored; at most 32 distinct names.     | none                                      | 1.1   |

`MOCKUP_DEVICES` is the closed list `DESKTOP`, `MOBILE`, `TABLET`, `AGNOSTIC` (type
`MockupDevice`).

`MOCKUP_EXTENSION_NAME` is `^[a-z][a-z0-9-]{0,23}\.[a-zA-Z][a-zA-Z0-9-]{0,29}$`: a lower-case
prefix of 1 to 24 characters, a dot, and a name of 1 to 30 characters, for example
`acme.projects` or `acme.restoreProject`.

### mockupCapabilitiesOf

```ts
function mockupCapabilitiesOf(features: readonly string[]): MockupCapabilitiesVerdict;

type MockupCapabilitiesVerdict =
  { ok: true; capabilities: MockupCapabilities } | { ok: false; reason: string };
```

It reads the features in order, then checks the set as a whole. It returns the first refusal it
meets:

| Reason                                                   | When                                                                                                                    |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `unknown capability: <feature>`                          | A flag outside the table above, or a value whose key is not `devices`, `pixel-ratio`, `max-duration-ms` or `extension`. |
| `unknown devices: <value>`                               | An item of `devices:` is not in `MOCKUP_DEVICES` (an empty item included, as in `devices:`).                            |
| `invalid pixel ratio: <value>`                           | `pixel-ratio:` is not an integer from 1 to 4.                                                                           |
| `invalid maximum duration: <value>`                      | `max-duration-ms:` is not an integer of at least 1,000.                                                                 |
| `invalid provider extension: <value>`                    | `extension:` does not match `MOCKUP_EXTENSION_NAME`.                                                                    |
| `more than 32 provider extensions`                       | A 33rd distinct extension name.                                                                                         |
| `no output declared (output.html or output.image)`       | Neither `output.html` nor `output.image`.                                                                               |
| `edit.image without output.image`                        | `edit.image` without `output.image`.                                                                                    |
| `design-system.remote and design-system.prompt together` | Both design system flags.                                                                                               |
| `neither generate nor recover`                           | Neither `generate` nor `recover`. A provider that only reads screens back is valid.                                     |

On success, `capabilities` is a `MockupCapabilities`:

| Field            | Type                                     | Value                                                              |
| ---------------- | ---------------------------------------- | ------------------------------------------------------------------ |
| `output`         | `{ html: boolean; image: boolean }`      | From `output.html` and `output.image`.                             |
| `generate`       | boolean                                  | From `generate`.                                                   |
| `edit`           | array of `'remote'`, `'image'`           | In this order, from `edit.remote` and `edit.image`.                |
| `reference`      | array of `'remote'`, `'html'`, `'image'` | In this order, from the `reference.*` flags.                       |
| `designSystem`   | `'remote'`, `'prompt'` or `null`         | From the `design-system.*` flags; `null` when neither is declared. |
| `remoteProject`  | boolean                                  | From `remote-project`.                                             |
| `recover`        | boolean                                  | From `recover`.                                                    |
| `devices`        | array of `MockupDevice`                  | From `devices:`, or the four devices.                              |
| `pixelRatio`     | number                                   | From `pixel-ratio:`, or 1.                                         |
| `maxDurationMs`  | number                                   | From `max-duration-ms:`, or 300,000.                               |
| `turn`           | boolean                                  | From `turn` (1.1).                                                 |
| `importImage`    | boolean                                  | From `import-image` (1.1).                                         |
| `testConnection` | boolean                                  | From `test-connection` (1.1).                                      |
| `extensions`     | array of strings                         | The declared extension names, in first occurrence order (1.1).     |

The 1.1 fields are optional for a connector: without the new features, they are `false` or empty.

> **Known limitation.** `pixel-ratio:` and `max-duration-ms:` are parsed with JavaScript
> `Number()`, which also accepts forms such as `0x2`, ` 2` (leading space), `2.0` or `1e6`. Very
> large finite values (such as `max-duration-ms:1e308`) are accepted and lowered to 900,000; a
> value that `Number()` turns into `Infinity` (such as `max-duration-ms:1e400`) is not an integer
> and is refused with `invalid maximum duration: <value>`. When a value feature is repeated, the
> last one wins.

> **Known limitation.** `MOCKUP_EXTENSION_NAME` accepts names of up to 55 characters, but a
> manifest feature is at most 64 characters, so `extension:<name>` can only declare names of up to
> 54 characters.

> **Unspecified.** `mockupCapabilitiesOf` checks only the four rules above. It does not check, for
> example, `reference.image` without any image support, `edit.remote` or `reference.remote`
> without `remote-project`, or `import-image` without `turn`. The meaning of `pixelRatio` and
> `devices` for a provider whose files declare other values is not defined.

## Common types

### Identifiers

| Name           | Schema                              | Meaning                                                                                                                                                                                                                       |
| -------------- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `connectionId` | string, length 1 to 256             | The connection to use.                                                                                                                                                                                                        |
| `projectKey`   | string matching `^[0-9a-f]{16,64}$` | The host's project as the connector sees it: an opaque, stable key derived by the host, never the project's path. The connector uses it to store per-project state (a linked remote project, for example) in its data folder. |

> **Unspecified.** How the host derives `projectKey` is not defined.

### Remote reference

`remoteRefSchema`, type `RemoteRef`: an opaque reference to a screen at the provider. The host
stores it and returns it unchanged.

- an object whose keys are strings of at most 64 characters;
- whose values are a string of at most 4,096 characters, a number, a boolean or `null` (no nested
  object or array);
- whose JSON serialization (`JSON.stringify`) is at most 16,384 characters
  (`MOCKUP_LIMITS.remoteJsonChars`; message `reference too large`).

### Opaque JSON object

Several fields (`theme`, `designTokens`, `brief`, the `payload` and result of `mockup.extension`)
use the same schema, which the package does not export under a name: an object whose keys are
strings of at most 128 characters, with any values, whose JSON serialization is at most 65,536
characters (`MOCKUP_LIMITS.themeJsonChars`; message `object too large`).

### Images

Image bytes use `imageBytesSchema`: a `Uint8Array` (a Node.js `Buffer` is accepted) of at most
26,214,400 bytes (25 MiB), never a string. See [Image bytes](images.md#image-bytes), which also
notes that the wire encoding of bytes is unspecified (see also
[Binary values](transport.md#binary-values)). The media type of an image sent with a
request is the closed list `image/png`, `image/jpeg`.

### Mockup request

`mockupRequestSchema`, type `MockupRequest`: what the host asks for.

| Field             | Type                 | Required | Constraints              | Meaning                                                                                                                                                     |
| ----------------- | -------------------- | -------- | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `prompt`          | string               | yes      | length 1 to 65,536       | The prompt composed by the host.                                                                                                                            |
| `device`          | `MockupDevice`       | no       | enum of `MOCKUP_DEVICES` | The target device.                                                                                                                                          |
| `language`        | string               | yes      | enum `fr`, `en`          | The language of the provider's texts (`providerNote`, `detail`).                                                                                            |
| `designSystemRef` | string               | no       | length at most 1,024     | The design system's reference at the provider (`designSystem: 'remote'`). Absent: no reference (with `prompt`, the design system is already in the prompt). |
| `title`           | string               | no       | length at most 256       | The title of the screen, used to name it at the provider.                                                                                                   |
| `reference`       | one of three objects | no       | see below                | A mockup whose visual identity to reuse, according to the provider's `reference` capability.                                                                |

`reference` is one of:

| Variant | Fields                                                                             |
| ------- | ---------------------------------------------------------------------------------- |
| remote  | `remote`: `RemoteRef`, required                                                    |
| html    | `html`: string of at most 5,242,880 characters, required                           |
| image   | `image`: image bytes, required; `mediaType`: `image/png` or `image/jpeg`, required |

The variants are tried in this order and unknown keys are dropped, so an object with both
`remote` and `html` is read as the remote variant.

> **Known limitation.** `language` is a closed list of two values, frozen in protocol 1.1: adding a
> value would make an older peer reject the message. It is narrower than the `locale` of
> [`initialize`](lifecycle.md#initialize), which is a free string.

### Files of a screen

`mockupFilesSchema`, type `MockupFiles`: the files of a screen, raw. The host is expected to validate
them before any use.

| Field            | Type               | Required | Constraints                                   | Meaning                                                                               | Since |
| ---------------- | ------------------ | -------- | --------------------------------------------- | ------------------------------------------------------------------------------------- | ----- |
| `kind`           | string             | yes      | enum `html`, `image`                          | `html`: HTML code is expected; `image`: an image only.                                | 1.0   |
| `image`          | image bytes        | no       | `Uint8Array`, at most 25 MiB                  | The image of the screen.                                                              | 1.0   |
| `imageMediaType` | string             | no       | enum `image/png`, `image/jpeg`                | The media type of `image`.                                                            | 1.0   |
| `html`           | string             | no       | length at most 5,242,880                      | The HTML code of the screen.                                                          | 1.0   |
| `width`          | integer            | no       | 1 to 100,000                                  | Width in image pixels.                                                                | 1.0   |
| `height`         | integer            | no       | 1 to 100,000                                  | Height in image pixels.                                                               | 1.0   |
| `pixelRatio`     | integer            | no       | 1 to 4                                        | The ratio from image pixels to design pixels: the design width is derived through it. | 1.0   |
| `device`         | `MockupDevice`     | no       | enum of `MOCKUP_DEVICES`                      | The device of the screen.                                                             | 1.0   |
| `theme`          | opaque JSON object | no       | see [Opaque JSON object](#opaque-json-object) | The rendered theme (colors, fonts…), as the provider describes it.                    | 1.0   |
| `remote`         | `RemoteRef`        | no       |                                               | The screen at the provider, for a later edit or recovery.                             | 1.0   |
| `generatedBy`    | string             | no       | length at most 128                            | A short label from the provider (for example the model that produced the screen).     | 1.0   |
| `screenType`     | string             | no       | length at most 64                             | The kind of screen at the provider (`IMAGE`: an image only, such as a badge or logo). | 1.1   |
| `designTokens`   | opaque JSON object | no       | see [Opaque JSON object](#opaque-json-object) | The screen's design tokens, as the provider describes them.                           | 1.1   |

> **Known limitation.** The schema does not tie `kind` to the other fields: `kind: "html"` without
> `html`, or `image` without `imageMediaType`, is valid. Consistency is left to the host's
> validation.

### Failure kinds

`MOCKUP_FAILURE_KINDS`, type `MockupFailureKind`:

| Kind          | Meaning                                      |
| ------------- | -------------------------------------------- |
| `timeout`     | The request went out; the response was lost. |
| `network`     | The request went out; the response was lost. |
| `unreachable` | The request never went out.                  |
| `unavailable` | The service cannot serve it (overload, 5xx). |
| `rejected`    | The request itself is refused.               |
| `auth`        | Credentials missing or refused.              |
| `quota`       | Quota exhausted.                             |

> **Unspecified.** What distinguishes `timeout` from `network` is not defined beyond the shared
> description.

### Outcome

`mockupOutcomeSchema`, type `MockupOutcome`: the result of `mockup.generate` and `mockup.edit`, a
union discriminated by `status`.

| `status`                | Fields                                                                                                                                                                          |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `delivered`             | `files`: `MockupFiles`, required; `recovered`: boolean, optional (the screen was read back after an interruption); `providerNote`: string of at most 2,048 characters, optional |
| `empty`                 | `detail`: string of at most 2,048 characters, optional                                                                                                                          |
| `unavailable` or `lost` | `kind`: `MockupFailureKind`, required; `detail`, optional                                                                                                                       |
| `failed`                | `kind`: `MockupFailureKind`, required; `detail`, optional; `refusal`: `target_gone` or `target_refused`, optional; `uncertain`: boolean, optional                               |

Meaning of each status:

- `delivered`: the screen's files.
- `empty`: a response with no usable screen.
- `unavailable`: the provider cannot serve it. The host stops the batch of requests, with no retry.
- `lost`: a screen may have been started and then lost. The host stops the batch, with no retry.
- `failed`: the request failed; the batch goes on. `refusal` tells the host that the target is gone
  (`target_gone`) or was refused (`target_refused`): a fallback is then possible. `uncertain: true`
  says that a screen may have been created despite the failure: no fallback, since it would create
  a duplicate.

`detail` and `providerNote` are provider texts in the request's `language`. A `cancelled` status
does not exist on the wire: cancellation is a host-side state.

> **Unspecified.** The "batch" and the "fallback" are host concepts the package does not define:
> which requests form a batch, and what the fallback after a refused edit is.

### Deadline

`deadlineAt` (1.1, optional, on `mockup.generate` and `mockup.edit`) is a positive integer: the
deadline of the call, as a value of the host's `Date.now()` (milliseconds since the Unix epoch).
It is shared by an edit and its fallback. The provider honors it; the host cuts off at its own
deadline in any case.

> **Known limitation.** `deadlineAt` assumes the connector reads the same clock as the host (the
> same machine). Nothing in the protocol carries a clock offset.

## Methods

The examples use JSON. A message that carries image bytes cannot be written as JSON and is shown
as a JavaScript value instead.

### mockup.generate

Generates a new screen.

Params (`mockupGenerateParamsSchema`, type `MockupGenerateParams`):

| Field          | Type            | Required | Constraints                           |
| -------------- | --------------- | -------- | ------------------------------------- |
| `connectionId` | string          | yes      | length 1 to 256                       |
| `projectKey`   | string          | yes      | matches `^[0-9a-f]{16,64}$`           |
| `request`      | `MockupRequest` | yes      | see [Mockup request](#mockup-request) |
| `deadlineAt`   | integer         | no       | positive (1.1)                        |

Result: a `MockupOutcome` (see [Outcome](#outcome)).

```json
{
  "jsonrpc": "2.0",
  "id": 21,
  "method": "mockup.generate",
  "params": {
    "connectionId": "conn-1",
    "projectKey": "3f9a0c4be21d7a58",
    "request": {
      "prompt": "A landing page for a bakery, with a hero image and a menu section",
      "device": "DESKTOP",
      "language": "en",
      "title": "Landing page"
    },
    "deadlineAt": 1796725800000
  }
}
```

```json
{
  "jsonrpc": "2.0",
  "id": 21,
  "result": {
    "status": "delivered",
    "files": {
      "kind": "html",
      "html": "<!doctype html><html><body><h1>Bakery</h1></body></html>",
      "width": 1280,
      "height": 2400,
      "device": "DESKTOP",
      "remote": { "project": "p-42", "screen": "s-7" },
      "generatedBy": "acme-design-2"
    }
  }
}
```

A delivered image, as a JavaScript value:

```js
const response = {
  jsonrpc: '2.0',
  id: 22,
  result: {
    status: 'delivered',
    files: {
      kind: 'image',
      image: new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      imageMediaType: 'image/png',
      width: 2560,
      height: 1600,
      pixelRatio: 2,
      screenType: 'IMAGE',
    },
  },
};
```

### mockup.edit

Edits an existing screen.

Params (`mockupEditParamsSchema`, type `MockupEditParams`): the fields of `mockup.generate`, plus:

| Field    | Type               | Required | Constraints                                                                                  |
| -------- | ------------------ | -------- | -------------------------------------------------------------------------------------------- |
| `target` | one of two objects | yes      | `{ remote: RemoteRef }`, or `{ image: image bytes, mediaType: "image/png" or "image/jpeg" }` |

The remote variant edits the provider's screen (`edit.remote`); the image variant sends an image
along with the prompt (`edit.image`).

Result: a `MockupOutcome`. A `failed` outcome with `refusal` tells the host whether the target is
gone or was refused; see [Outcome](#outcome).

```json
{
  "jsonrpc": "2.0",
  "id": 23,
  "method": "mockup.edit",
  "params": {
    "connectionId": "conn-1",
    "projectKey": "3f9a0c4be21d7a58",
    "request": { "prompt": "Make the header sticky", "language": "en" },
    "target": { "remote": { "project": "p-42", "screen": "s-7" } },
    "deadlineAt": 1796725800000
  }
}
```

```json
{
  "jsonrpc": "2.0",
  "id": 23,
  "result": {
    "status": "failed",
    "kind": "rejected",
    "refusal": "target_gone",
    "detail": "The screen no longer exists."
  }
}
```

### mockup.applyDesignSystem

Stores a design system at the provider.

Params (`mockupApplyDesignSystemParamsSchema`, type `MockupApplyDesignSystemParams`):

| Field          | Type               | Required | Constraints                                   | Meaning                                                                |
| -------------- | ------------------ | -------- | --------------------------------------------- | ---------------------------------------------------------------------- |
| `connectionId` | string             | yes      | length 1 to 256                               |                                                                        |
| `projectKey`   | string             | yes      | matches `^[0-9a-f]{16,64}$`                   |                                                                        |
| `brief`        | opaque JSON object | yes      | see [Opaque JSON object](#opaque-json-object) | The validated visual brief: an opaque JSON object defined by the host. |

Result (`mockupRefResultSchema`, type `MockupRefResult`):

| Field    | Type             | Required | Constraints          | Meaning                                                                                     |
| -------- | ---------------- | -------- | -------------------- | ------------------------------------------------------------------------------------------- |
| `ref`    | string or `null` | yes      | length at most 1,024 | The reference at the provider, or `null`.                                                   |
| `reason` | string           | no       | length at most 64    | A short reason code for `ref: null` (`no_project`, `unavailable`…), translated by the host. |
| `detail` | string           | no       | length at most 2,048 | A provider text.                                                                            |

A request's `designSystemRef` carries such a reference.

```json
{
  "jsonrpc": "2.0",
  "id": 24,
  "method": "mockup.applyDesignSystem",
  "params": {
    "connectionId": "conn-1",
    "projectKey": "3f9a0c4be21d7a58",
    "brief": { "colors": { "primary": "#8a4b2a" }, "fonts": ["Inter"] }
  }
}
```

```json
{ "jsonrpc": "2.0", "id": 24, "result": { "ref": "ds-981" } }
```

> **Unspecified.** The shape of `brief` is left to the host. The list of `reason` codes is open and
> not defined.

### mockup.newRemoteProject

Creates a new remote project at the provider for the host's project.

Params (`mockupNewRemoteProjectParamsSchema`, type `MockupNewRemoteProjectParams`):

| Field          | Type   | Required | Constraints                 |
| -------------- | ------ | -------- | --------------------------- |
| `connectionId` | string | yes      | length 1 to 256             |
| `projectKey`   | string | yes      | matches `^[0-9a-f]{16,64}$` |
| `title`        | string | no       | length at most 256          |

Result: a `MockupRefResult` (see [mockup.applyDesignSystem](#mockupapplydesignsystem)).

```json
{
  "jsonrpc": "2.0",
  "id": 25,
  "method": "mockup.newRemoteProject",
  "params": { "connectionId": "conn-1", "projectKey": "3f9a0c4be21d7a58", "title": "Bakery site" }
}
```

```json
{ "jsonrpc": "2.0", "id": 25, "result": { "ref": null, "reason": "unavailable" } }
```

> **Unspecified.** What `ref` designates here (the new remote project), how the connector links it
> to `projectKey`, and what happens to a previously linked project are not defined.

### mockup.recover

Reads a screen back from the provider, from its remote reference.

Params (`mockupRecoverParamsSchema`, type `MockupRecoverParams`):

| Field          | Type        | Required | Constraints                               |
| -------------- | ----------- | -------- | ----------------------------------------- |
| `connectionId` | string      | yes      | length 1 to 256                           |
| `projectKey`   | string      | yes      | matches `^[0-9a-f]{16,64}$`               |
| `remote`       | `RemoteRef` | yes      | see [Remote reference](#remote-reference) |

Result (`mockupRecoverResultSchema`, type `MockupRecoverResult`), discriminated by `status`:

| `status`    | Fields                                                                                                                                                                                                                                                                           |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `delivered` | `files`: `MockupFiles`, required; `providerNote`: string of at most 2,048 characters, optional (1.1: why the image is missing); `htmlNote`: same bounds, optional (1.1: why the code is missing)                                                                                 |
| `failed`    | `kind`: `MockupFailureKind`, required; `detail`, optional; `refusal`: `target_gone` or `target_refused`, optional; `reason`: string of at most 64 characters, optional (1.1: a short reason code from the provider, such as `no_key` or `other_account`, translated by the host) |

```json
{
  "jsonrpc": "2.0",
  "id": 26,
  "method": "mockup.recover",
  "params": {
    "connectionId": "conn-1",
    "projectKey": "3f9a0c4be21d7a58",
    "remote": { "project": "p-42", "screen": "s-7" }
  }
}
```

```json
{
  "jsonrpc": "2.0",
  "id": 26,
  "result": {
    "status": "delivered",
    "files": { "kind": "html", "html": "<!doctype html><html><body><h1>Bakery</h1></body></html>" },
    "providerNote": "The provider kept no image for this screen."
  }
}
```

> **Known limitation.** `providerNote` and `htmlNote` are described as provider texts in the
> requested language, but the params of `mockup.recover` carry no `language`.

### mockup.openTurn

Protocol 1.1, feature `turn`. The provider opens a host turn: a unit of work of the host that may
contain several mockup requests. The connector checks its account and remote project and returns
what the host needs for the turn, or a refusal.

The host passes what it knows about the project, never its path.

Params (`mockupOpenTurnParamsSchema`, type `MockupOpenTurnParams`):

| Field          | Type    | Required | Constraints                                                | Meaning                                                                                                                                |
| -------------- | ------- | -------- | ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `connectionId` | string  | yes      | length 1 to 256                                            |                                                                                                                                        |
| `projectKey`   | string  | yes      | matches `^[0-9a-f]{16,64}$`                                |                                                                                                                                        |
| `language`     | string  | yes      | enum `fr`, `en`                                            | The same closed list as `MockupRequest.language`.                                                                                      |
| `announce`     | boolean | yes      |                                                            | `false` when the turn is opened outside the host's design flow: no notice is then marked as shown.                                     |
| `projectTitle` | string  | no       | length at most 256                                         | The display name of the project's folder (the title of a remote project to create).                                                    |
| `mockups`      | array   | yes      | at most 2,000 items (`MOCKUP_LIMITS.turnMockups`)          | The mockups already written for this project: clues to a lost remote project, and to mockups made unreachable by a change.             |
| `priorState`   | string  | no       | length at most 1,048,576 (`MOCKUP_LIMITS.priorStateChars`) | An opaque prior state supplied once by the host for this provider, as raw text, to adopt if the provider has nothing for this project. |

An item of `mockups`:

| Field       | Type        | Required | Constraints       | Meaning                                                                         |
| ----------- | ----------- | -------- | ----------------- | ------------------------------------------------------------------------------- |
| `remote`    | `RemoteRef` | yes      |                   | The mockup's reference at the provider.                                         |
| `createdAt` | string      | no       | length at most 64 | The generation date (ISO), empty if unknown.                                    |
| `rejected`  | boolean     | no       |                   | The user discarded this mockup: it is not counted among those made unreachable. |

Result (`mockupOpenTurnResultSchema`, type `MockupOpenTurnResult`), discriminated by `status`.

`ready`:

| Field             | Type    | Required | Constraints                                                                                                  | Meaning                                                                                              |
| ----------------- | ------- | -------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| `status`          | `ready` | yes      |                                                                                                              |                                                                                                      |
| `turnId`          | string  | no       | length at most 64                                                                                            | Passed back to `mockup.importImage`: a single import per image and per turn.                         |
| `notices`         | string  | no       | length at most 16,384 (`MOCKUP_LIMITS.noticeChars`)                                                          | Notices to show before the host's response (Markdown), in the requested language.                    |
| `notes`           | array   | no       | at most 20 items                                                                                             | Items of `{ screenName: string (at most 256, required), detail: string (at most 2 048, optional) }`. |
| `account`         | string  | no       | length at most 128                                                                                           | The account in use, opaque.                                                                          |
| `accountChanged`  | boolean | no       |                                                                                                              | The account has changed.                                                                             |
| `scope`           | object  | no       | `project`: string of at most 256, required; `accounts`: array of at most 20 strings of at most 128, required | What may serve as a reference (see below).                                                           |
| `designSystemRef` | string  | no       | length at most 1,024                                                                                         | The design system stored at the provider for this project.                                           |
| `importAvailable` | boolean | no       |                                                                                                              | Whether the image import route is open for this account.                                             |
| `fallbackMinMs`   | integer | no       | 0 to 900,000                                                                                                 | A refused edit falls back only if at least this much time remains.                                   |
| `waitingText`     | string  | no       | length at most 512                                                                                           | The waiting message shown when a screen is started.                                                  |
| `noRetryText`     | string  | no       | length at most 1,024                                                                                         | What follows a lost screen ("no retry").                                                             |

`scope` tells what may serve as a reference: a screen whose `remote.project` is `scope.project`
and whose `remote.account` is one of `scope.accounts`. When `scope` is absent, any screen from this
provider may serve.

`refused`:

| Field          | Type      | Required | Constraints                                               | Meaning                                                                                                   |
| -------------- | --------- | -------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `status`       | `refused` | yes      |                                                           |                                                                                                           |
| `reason`       | string    | yes      | enum `not_configured`, `unreachable`, `no_remote_project` | `not_configured`: credentials missing; `unreachable`: the provider does not respond; `no_remote_project`. |
| `text`         | string    | yes      | length at most 16,384                                     | The text shown in place of each request, in the requested language.                                       |
| `report`       | string    | no       | enum `skipped`, `failed`                                  | The kind of the summary entry.                                                                            |
| `reportDetail` | string    | no       | length at most 2,048                                      | A short reason for the summary entry (otherwise `text`).                                                  |
| `style`        | string    | no       | enum `warning`, `emphasis`                                | A presentation hint.                                                                                      |
| `announce`     | boolean   | no       |                                                           |                                                                                                           |

The text fields (`notices`, `waitingText`, `noRetryText`, `text`) and the `report` and `style`
fields are host-rendered hints: the host decides whether and how to show them.

```json
{
  "jsonrpc": "2.0",
  "id": 27,
  "method": "mockup.openTurn",
  "params": {
    "connectionId": "conn-1",
    "projectKey": "3f9a0c4be21d7a58",
    "language": "en",
    "announce": true,
    "projectTitle": "Bakery site",
    "mockups": [
      {
        "remote": { "project": "p-42", "screen": "s-7", "account": "acct-01" },
        "createdAt": "2026-11-01T10:00:00Z"
      }
    ]
  }
}
```

```json
{
  "jsonrpc": "2.0",
  "id": 27,
  "result": {
    "status": "ready",
    "turnId": "turn-5",
    "account": "acct-01",
    "accountChanged": false,
    "scope": { "project": "p-42", "accounts": ["acct-01"] },
    "designSystemRef": "ds-981",
    "importAvailable": true,
    "fallbackMinMs": 60000
  }
}
```

```json
{
  "jsonrpc": "2.0",
  "id": 28,
  "result": {
    "status": "refused",
    "reason": "not_configured",
    "text": "Add an API key to the connection to create mockups.",
    "report": "skipped",
    "style": "warning"
  }
}
```

> **Known limitation.** `mockup.openTurn` carries host-specific interface hints, and is frozen as
> such in protocol 1.1:
>
> - the turn is a host concept with no other definition in the protocol: no method closes a turn,
>   and the lifetime of `turnId` is not defined;
> - `priorState` is an opaque, host-supplied text for one provider, "supplied once"; its format is
>   not defined, and the protocol does not say how the host knows it was adopted;
> - `notices`, `waitingText`, `noRetryText`, `text`, `report`, `reportDetail`, `style` and the
>   `announce` field of a refusal are texts and presentation hints for the host's interface, not
>   data;
> - `language` is the closed list `fr`, `en` (see [Mockup request](#mockup-request)).
>
> Changing any of these would break 1.1 peers.

> **Unspecified.** The meaning of `notes`, of `announce` in a `refused` result and of
> `no_remote_project` is not defined further. The schema documentation says the `scope.project`
> match holds "even without a prefix" without defining that prefix, and that a screen may serve
> "only if the account has not changed" when the accounts are absent, although `scope.accounts`
> is required; the case it covers is not defined. When the host opens a turn,
> and what it does with a `ready` result whose optional fields are all absent, is not defined.

### mockup.importImage

Protocol 1.1, feature `import-image`. An image, already prepared by the host, becomes a screen at
the provider.

Params (`mockupImportImageParamsSchema`, type `MockupImportImageParams`):

| Field          | Type        | Required | Constraints                    | Meaning                                 |
| -------------- | ----------- | -------- | ------------------------------ | --------------------------------------- |
| `connectionId` | string      | yes      | length 1 to 256                |                                         |
| `projectKey`   | string      | yes      | matches `^[0-9a-f]{16,64}$`    |                                         |
| `turnId`       | string      | no       | length at most 64              | The `turnId` of the `ready` turn.       |
| `image`        | image bytes | yes      | `Uint8Array`, at most 25 MiB   | The image.                              |
| `mediaType`    | string      | yes      | enum `image/png`, `image/jpeg` | The media type of `image`.              |
| `title`        | string      | yes      | length at most 256             | The title of the screen (may be empty). |

Result (`mockupImportImageResultSchema`, type `MockupImportImageResult`), discriminated by
`status`:

| `status`               | Fields                                                                                                                                        |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `imported` or `cached` | `remote`: `RemoteRef`, required                                                                                                               |
| `route-unavailable`    | none                                                                                                                                          |
| `failed`               | `failure`, required: `{ kind: string (at most 64, required), status: integer 100 to 599 (optional), reason: string (at most 512, optional) }` |

```js
const request = {
  jsonrpc: '2.0',
  id: 29,
  method: 'mockup.importImage',
  params: {
    connectionId: 'conn-1',
    projectKey: '3f9a0c4be21d7a58',
    turnId: 'turn-5',
    image: new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    mediaType: 'image/png',
    title: 'Logo',
  },
};
```

```json
{
  "jsonrpc": "2.0",
  "id": 29,
  "result": {
    "status": "imported",
    "remote": { "project": "p-42", "screen": "s-12", "imported": true }
  }
}
```

> **Unspecified.** The difference between `imported` and `cached` is not defined beyond "a single
> import per image and per turn". The relation between `route-unavailable` and
> `importAvailable` in `mockup.openTurn` is not stated. `failure.kind` is a free string, not a
> `MockupFailureKind`, and the values of `failure.kind` and the meaning of `failure.status`
> (an integer from 100 to 599) are not defined.

### mockup.testConnection

Protocol 1.1, feature `test-connection`. Tests the connection without any paid call.

Params (`mockupTestConnectionParamsSchema`):

| Field          | Type   | Required | Constraints     |
| -------------- | ------ | -------- | --------------- |
| `connectionId` | string | yes      | length 1 to 256 |

Result (`mockupTestConnectionResultSchema`, type `MockupTestConnectionResult`):

| Field    | Type   | Required | Constraints                                      |
| -------- | ------ | -------- | ------------------------------------------------ |
| `state`  | string | yes      | enum `ok`, `auth`, `unreachable`, `incompatible` |
| `detail` | string | no       | length at most 512                               |

`MOCKUP_CONNECTION_STATES` holds the same values, in the same order, as `CONNECTION_STATES`, the
states of [`ai.testConnection`](models.md#aitestconnection) (checked by `test/mockup.test.ts`).

```json
{
  "jsonrpc": "2.0",
  "id": 30,
  "method": "mockup.testConnection",
  "params": { "connectionId": "conn-1" }
}
```

```json
{ "jsonrpc": "2.0", "id": 30, "result": { "state": "auth", "detail": "The API key was refused." } }
```

> **Known limitation.** Unlike `ai.testConnection`, the params have no `draft` (a `draft` member
> is dropped when the params are parsed), so a connection that is not saved yet cannot be tested
> through this method.

### mockup.extension

Protocol 1.1, one `extension:<name>` feature per operation. Calls a provider-specific operation,
for example reading and changing the linked remote project.

Params (`mockupExtensionParamsSchema`, type `MockupExtensionParams`):

| Field          | Type               | Required | Constraints                                   |
| -------------- | ------------------ | -------- | --------------------------------------------- |
| `connectionId` | string             | yes      | length 1 to 256                               |
| `projectKey`   | string             | yes      | matches `^[0-9a-f]{16,64}$`                   |
| `name`         | string             | yes      | matches `MOCKUP_EXTENSION_NAME`               |
| `payload`      | opaque JSON object | yes      | see [Opaque JSON object](#opaque-json-object) |

Result (`mockupExtensionResultSchema`, type `MockupExtensionResult`): an opaque JSON object, with
the same bounds.

The host calls only the names the connector declared as `extension:<name>` features, and validates
the result against its own schema for that operation before any use.

```json
{
  "jsonrpc": "2.0",
  "id": 31,
  "method": "mockup.extension",
  "params": {
    "connectionId": "conn-1",
    "projectKey": "3f9a0c4be21d7a58",
    "name": "acme.projects",
    "payload": {}
  }
}
```

```json
{
  "jsonrpc": "2.0",
  "id": 31,
  "result": { "projects": [{ "id": "p-42", "title": "Bakery site", "linked": true }] }
}
```

> **Unspecified.** The schema of each operation is private to the host and the connector that
> agree on it; the protocol defines no registry of extension names and no error for an operation
> the connector does not know (the params schema accepts any name that matches the pattern).

## Errors

The methods report a provider failure inside their result (`failed`, `unavailable`, `lost`,
`empty`, `refused`, `route-unavailable`, `ref: null`, `state`). The [reference peer](reference-peer.md) (`RpcPeer`)
and the JSON-RPC codes (`RPC_ERRORS`, see [Error codes](json-rpc.md#error-codes)) add these:

| Case                                                                                                                                                                                                                                                                                                             | Code                       | Sent by                                                  |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- | -------------------------------------------------------- |
| The connector does not accept or does not serve the method                                                                                                                                                                                                                                                       | `METHOD_NOT_FOUND` -32601  | connector                                                |
| The params fail the method's schema                                                                                                                                                                                                                                                                              | `INVALID_PARAMS` -32602    | connector (the reference peer also refuses to send them) |
| The host cancelled the call (`$/cancelRequest`): the host's peer rejects the call locally at once; the connector answers `REQUEST_CANCELLED` if its handler then fails (any thrown error, an `RpcCallError` included), while a handler that still returns a valid result sends a success, which the host ignores | `REQUEST_CANCELLED` -32800 | host, locally; connector                                 |
| The connector's handler returned a result outside the schema, or, when the call was not cancelled, threw an error other than `RpcCallError` (which keeps its own code)                                                                                                                                           | `INTERNAL_ERROR` -32603    | connector                                                |

A received result that fails its schema is a protocol error: the reference peer calls
`onProtocolError` and rejects the pending call locally.

> **Unspecified.** Whether a connector may also answer a `mockup.*` request with a
> `PROVIDER_ERROR` (-32001) instead of a failure inside the result, and how a host treats it, is
> not defined.

## Limits

`MOCKUP_LIMITS`:

| Key               | Value                | Applies to                                                                 |
| ----------------- | -------------------- | -------------------------------------------------------------------------- |
| `imageBytes`      | 26,214,400 (25 MiB)  | One image (`imageBytesSchema`), here and in [image generation](images.md). |
| `htmlChars`       | 5,242,880            | `files.html`, `reference.html`.                                            |
| `promptChars`     | 65,536               | `request.prompt`, and the prompts of image generation.                     |
| `remoteJsonChars` | 16,384               | The JSON serialization of a `RemoteRef`.                                   |
| `themeJsonChars`  | 65,536               | The JSON serialization of an opaque JSON object.                           |
| `detailChars`     | 2,048                | `detail`, `providerNote`, `htmlNote`, `reportDetail`, `notes[].detail`.    |
| `maxDurationMs`   | 900,000 (15 minutes) | The cap of `max-duration-ms:`, and the maximum of `fallbackMinMs`.         |
| `turnMockups`     | 2,000                | Items of `mockup.openTurn` `mockups`.                                      |
| `priorStateChars` | 1,048,576            | `priorState`.                                                              |
| `noticeChars`     | 16,384               | `notices` and `text` of `mockup.openTurn`.                                 |

String lengths count characters (Unicode code points), as the zod schemas do; the serialized
sizes (`remoteJsonChars`, `themeJsonChars`) count the UTF-16 code units of the JSON text (see
[Units](limits.md#units)).

> **Unspecified.** How a host enforces `maxDurationMs` (the provider's declared time limit) is not
> defined by the package.

## What protocol 1.1 adds to 1.0

Compared with the frozen copy of protocol 1.0 (`test/frozen/protocol-v1.0.frozen.json`), protocol
1.1 only adds optional fields and new methods: no method disappears, no closed list changes and no
required field appears (`test/protocolCompat.test.ts`).

- New methods: `mockup.openTurn`, `mockup.importImage`, `mockup.testConnection`,
  `mockup.extension`. A 1.0 connector answers them with `METHOD_NOT_FOUND`.
- New features: `turn`, `import-image`, `test-connection`, `extension:<name>`, read into the new
  `MockupCapabilities` fields `turn`, `importImage`, `testConnection` and `extensions`.
- New optional fields:
  - `deadlineAt` in the params of `mockup.generate` and `mockup.edit`;
  - `screenType` and `designTokens` in `MockupFiles`, so in every `delivered` result;
  - `providerNote` and `htmlNote` in a `delivered` result of `mockup.recover`;
  - `reason` in a `failed` result of `mockup.recover`.

## Exported symbols

| Symbol                                                                    | Kind            | Described in                                            |
| ------------------------------------------------------------------------- | --------------- | ------------------------------------------------------- |
| `MOCKUP_FAMILY`                                                           | constant        | [Overview](#overview)                                   |
| `MOCKUP_LIMITS`                                                           | constant        | [Limits](#limits)                                       |
| `MOCKUP_DEVICES`, `MockupDevice`                                          | constant, type  | [Declaring features](#declaring-features)               |
| `MockupCapabilities`, `MockupCapabilitiesVerdict`, `mockupCapabilitiesOf` | types, function | [mockupCapabilitiesOf](#mockupcapabilitiesof)           |
| `MOCKUP_EXTENSION_NAME`                                                   | constant        | [Declaring features](#declaring-features)               |
| `remoteRefSchema`, `RemoteRef`                                            | schema, type    | [Remote reference](#remote-reference)                   |
| `imageBytesSchema`                                                        | schema          | [Images](#images), [Image bytes](images.md#image-bytes) |
| `mockupFilesSchema`, `MockupFiles`                                        | schema, type    | [Files of a screen](#files-of-a-screen)                 |
| `MOCKUP_FAILURE_KINDS`, `MockupFailureKind`                               | constant, type  | [Failure kinds](#failure-kinds)                         |
| `mockupOutcomeSchema`, `MockupOutcome`                                    | schema, type    | [Outcome](#outcome)                                     |
| `mockupRequestSchema`, `MockupRequest`                                    | schema, type    | [Mockup request](#mockup-request)                       |
| `mockupGenerateParamsSchema`, `MockupGenerateParams`                      | schema, type    | [mockup.generate](#mockupgenerate)                      |
| `mockupEditParamsSchema`, `MockupEditParams`                              | schema, type    | [mockup.edit](#mockupedit)                              |
| `mockupApplyDesignSystemParamsSchema`, `MockupApplyDesignSystemParams`    | schema, type    | [mockup.applyDesignSystem](#mockupapplydesignsystem)    |
| `mockupRefResultSchema`, `MockupRefResult`                                | schema, type    | [mockup.applyDesignSystem](#mockupapplydesignsystem)    |
| `mockupNewRemoteProjectParamsSchema`, `MockupNewRemoteProjectParams`      | schema, type    | [mockup.newRemoteProject](#mockupnewremoteproject)      |
| `mockupRecoverParamsSchema`, `MockupRecoverParams`                        | schema, type    | [mockup.recover](#mockuprecover)                        |
| `mockupRecoverResultSchema`, `MockupRecoverResult`                        | schema, type    | [mockup.recover](#mockuprecover)                        |
| `mockupOpenTurnParamsSchema`, `MockupOpenTurnParams`                      | schema, type    | [mockup.openTurn](#mockupopenturn)                      |
| `mockupOpenTurnResultSchema`, `MockupOpenTurnResult`                      | schema, type    | [mockup.openTurn](#mockupopenturn)                      |
| `mockupImportImageParamsSchema`, `MockupImportImageParams`                | schema, type    | [mockup.importImage](#mockupimportimage)                |
| `mockupImportImageResultSchema`, `MockupImportImageResult`                | schema, type    | [mockup.importImage](#mockupimportimage)                |
| `MOCKUP_CONNECTION_STATES`                                                | constant        | [mockup.testConnection](#mockuptestconnection)          |
| `mockupTestConnectionParamsSchema`                                        | schema          | [mockup.testConnection](#mockuptestconnection)          |
| `mockupTestConnectionResultSchema`, `MockupTestConnectionResult`          | schema, type    | [mockup.testConnection](#mockuptestconnection)          |
| `mockupExtensionParamsSchema`, `MockupExtensionParams`                    | schema, type    | [mockup.extension](#mockupextension)                    |
| `mockupExtensionResultSchema`, `MockupExtensionResult`                    | schema, type    | [mockup.extension](#mockupextension)                    |
| `MOCKUP_REQUEST_SCHEMAS`, `MOCKUP_CORE_REQUESTS`                          | constants       | [Overview](#overview)                                   |
