[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / MockupCapabilities

# Interface: MockupCapabilities

What the host reads from a mockup provider: the capabilities that
[mockupCapabilitiesOf](../functions/mockupCapabilitiesOf.md) derives from the features of the family's
declaration in the manifest.

## Properties

### designSystem

> **designSystem**: `"remote"` \| `"prompt"` \| `null`

`remote`: design system stored at the provider (`design-system.remote`,
`mockup.applyDesignSystem`); `prompt`: the brief is sent as text, in the
prompt (`design-system.prompt`); `null` when neither flag is declared. The
two flags together are refused.

***

### devices

> **devices**: readonly (`"DESKTOP"` \| `"MOBILE"` \| `"TABLET"` \| `"AGNOSTIC"`)[]

The devices the provider serves, from `devices:<list>` (duplicates
removed, first occurrence order kept); all four [MOCKUP\_DEVICES](../variables/MOCKUP_DEVICES.md) by
default.

***

### edit

> **edit**: readonly (`"remote"` \| `"image"`)[]

How the provider edits a screen (`mockup.edit`), in this order:
`remote`: edits the provider's screen (`edit.remote` flag); `image`: an
image is sent along with the prompt (`edit.image` flag, which requires
`output.image`).

***

### extensions

> **extensions**: readonly `string`[]

Protocol 1.1 addition (optional for a connector): the provider-specific
operations it serves through `mockup.extension` (one `extension:<name>`
feature each; the host calls no other), in first occurrence order, without
duplicates, at most 32.

***

### generate

> **generate**: `boolean`

The provider generates new screens (`mockup.generate`): the `generate` flag.

***

### importImage

> **importImage**: `boolean`

Protocol 1.1 addition (optional for a connector), from the `import-image`
flag: it imports an image as a screen on its side (`mockup.importImage`).

***

### maxDurationMs

> **maxDurationMs**: `number`

From `max-duration-ms:<n>`, in milliseconds: at least 1,000, lowered to
900,000 (`MOCKUP_LIMITS.maxDurationMs`) when above it; 300,000 (5 minutes)
by default.

***

### output

> **output**: `object`

The kinds of files the provider produces: `html` from the `output.html`
flag, `image` from `output.image`. At least one of them is `true`.

#### html

> **html**: `boolean`

#### image

> **image**: `boolean`

***

### pixelRatio

> **pixelRatio**: `number`

From `pixel-ratio:<n>`: an integer from 1 to 4; 1 by default.

***

### recover

> **recover**: `boolean`

The provider can read a screen back (`mockup.recover`): the `recover` flag.

***

### reference

> **reference**: readonly (`"remote"` \| `"image"` \| `"html"`)[]

How a new screen reuses the visual identity of a mockup, in this order:
`remote` (a screen at the provider), `html` (HTML code), `image` (an
image), from the `reference.remote`, `reference.html` and
`reference.image` flags.

***

### remoteProject

> **remoteProject**: `boolean`

The provider has remote projects (`mockup.newRemoteProject`): the `remote-project` flag.

***

### testConnection

> **testConnection**: `boolean`

Protocol 1.1 addition (optional for a connector), from the
`test-connection` flag: it tests its connection (`mockup.testConnection`).

***

### turn

> **turn**: `boolean`

Protocol 1.1 addition (optional for a connector), from the `turn` flag: the
provider opens a host turn itself (`mockup.openTurn`: account, remote
project, notices).
