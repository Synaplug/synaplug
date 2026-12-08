[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / MOCKUP\_REQUEST\_SCHEMAS

# Variable: MOCKUP\_REQUEST\_SCHEMAS

> `const` **MOCKUP\_REQUEST\_SCHEMAS**: `object`

Maps each method of the `design.mockup` family to its params and result
schemas. Every method is a request from the host to the connector;
`REQUEST_SCHEMAS` includes this map.

## Type Declaration

#### mockup.applyDesignSystem

> `readonly` **mockup.applyDesignSystem**: `object`

Stores a design system at the provider (since 1.0).

#### mockup.applyDesignSystem.params

> `readonly` **params**: `ZodObject`\<\{ `brief`: `ZodRecord`\<`ZodString`, `ZodUnknown`\>; `connectionId`: `ZodString`; `projectKey`: `ZodString`; \}, `$strip`\> = `mockupApplyDesignSystemParamsSchema`

#### mockup.applyDesignSystem.result

> `readonly` **result**: `ZodObject`\<\{ `detail`: `ZodOptional`\<`ZodString`\>; `reason`: `ZodOptional`\<`ZodString`\>; `ref`: `ZodNullable`\<`ZodString`\>; \}, `$strip`\> = `mockupRefResultSchema`

#### mockup.edit

> `readonly` **mockup.edit**: `object`

Edits an existing screen (since 1.0).

#### mockup.edit.params

> `readonly` **params**: `ZodObject`\<\{ `connectionId`: `ZodString`; `deadlineAt`: `ZodOptional`\<`ZodNumber`\>; `projectKey`: `ZodString`; `request`: `ZodObject`\<\{ `designSystemRef`: `ZodOptional`\<`ZodString`\>; `device`: `ZodOptional`\<`ZodEnum`\<\{ `AGNOSTIC`: `"AGNOSTIC"`; `DESKTOP`: `"DESKTOP"`; `MOBILE`: `"MOBILE"`; `TABLET`: `"TABLET"`; \}\>\>; `language`: `ZodEnum`\<\{ `en`: `"en"`; `fr`: `"fr"`; \}\>; `prompt`: `ZodString`; `reference`: `ZodOptional`\<`ZodUnion`\<readonly \[`ZodObject`\<\{ `remote`: ...; \}, `$strip`\>, `ZodObject`\<\{ `html`: ...; \}, `$strip`\>, `ZodObject`\<\{ `image`: ...; `mediaType`: ...; \}, `$strip`\>\]\>\>; `title`: `ZodOptional`\<`ZodString`\>; \}, `$strip`\>; `target`: `ZodUnion`\<readonly \[`ZodObject`\<\{ `remote`: `ZodRecord`\<`ZodString`, `ZodUnion`\<readonly \[..., ..., ..., ...\]\>\>; \}, `$strip`\>, `ZodObject`\<\{ `image`: `ZodCustom`\<`Uint8Array`\<`ArrayBufferLike`\>, `Uint8Array`\<`ArrayBufferLike`\>\>; `mediaType`: `ZodEnum`\<\{ `image/jpeg`: `"image/jpeg"`; `image/png`: `"image/png"`; \}\>; \}, `$strip`\>\]\>; \}, `$strip`\> = `mockupEditParamsSchema`

#### mockup.edit.result

> `readonly` **result**: `ZodDiscriminatedUnion`\<\[`ZodObject`\<\{ `files`: `ZodObject`\<\{ `designTokens`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodUnknown`\>\>; `device`: `ZodOptional`\<`ZodEnum`\<\{ `AGNOSTIC`: ...; `DESKTOP`: ...; `MOBILE`: ...; `TABLET`: ...; \}\>\>; `generatedBy`: `ZodOptional`\<`ZodString`\>; `height`: `ZodOptional`\<`ZodNumber`\>; `html`: `ZodOptional`\<`ZodString`\>; `image`: `ZodOptional`\<`ZodCustom`\<`Uint8Array`\<...\>, `Uint8Array`\<...\>\>\>; `imageMediaType`: `ZodOptional`\<`ZodEnum`\<\{ `image/jpeg`: ...; `image/png`: ...; \}\>\>; `kind`: `ZodEnum`\<\{ `html`: `"html"`; `image`: `"image"`; \}\>; `pixelRatio`: `ZodOptional`\<`ZodNumber`\>; `remote`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodUnion`\<...\>\>\>; `screenType`: `ZodOptional`\<`ZodString`\>; `theme`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodUnknown`\>\>; `width`: `ZodOptional`\<`ZodNumber`\>; \}, `$strip`\>; `providerNote`: `ZodOptional`\<`ZodString`\>; `recovered`: `ZodOptional`\<`ZodBoolean`\>; `status`: `ZodLiteral`\<`"delivered"`\>; \}, `$strip`\>, `ZodObject`\<\{ `detail`: `ZodOptional`\<`ZodString`\>; `status`: `ZodLiteral`\<`"empty"`\>; \}, `$strip`\>, `ZodObject`\<\{ `detail`: `ZodOptional`\<`ZodString`\>; `kind`: `ZodEnum`\<\{ `auth`: `"auth"`; `network`: `"network"`; `quota`: `"quota"`; `rejected`: `"rejected"`; `timeout`: `"timeout"`; `unavailable`: `"unavailable"`; `unreachable`: `"unreachable"`; \}\>; `status`: `ZodEnum`\<\{ `lost`: `"lost"`; `unavailable`: `"unavailable"`; \}\>; \}, `$strip`\>, `ZodObject`\<\{ `detail`: `ZodOptional`\<`ZodString`\>; `kind`: `ZodEnum`\<\{ `auth`: `"auth"`; `network`: `"network"`; `quota`: `"quota"`; `rejected`: `"rejected"`; `timeout`: `"timeout"`; `unavailable`: `"unavailable"`; `unreachable`: `"unreachable"`; \}\>; `refusal`: `ZodOptional`\<`ZodEnum`\<\{ `target_gone`: `"target_gone"`; `target_refused`: `"target_refused"`; \}\>\>; `status`: `ZodLiteral`\<`"failed"`\>; `uncertain`: `ZodOptional`\<`ZodBoolean`\>; \}, `$strip`\>\], `"status"`\> = `mockupOutcomeSchema`

#### mockup.extension

> `readonly` **mockup.extension**: `object`

Calls a provider-specific operation (since 1.1).

#### mockup.extension.params

> `readonly` **params**: `ZodObject`\<\{ `connectionId`: `ZodString`; `name`: `ZodString`; `payload`: `ZodRecord`\<`ZodString`, `ZodUnknown`\>; `projectKey`: `ZodString`; \}, `$strip`\> = `mockupExtensionParamsSchema`

#### mockup.extension.result

> `readonly` **result**: `ZodRecord`\<`ZodString`, `ZodUnknown`\> = `mockupExtensionResultSchema`

#### mockup.generate

> `readonly` **mockup.generate**: `object`

Generates a new screen (since 1.0).

#### mockup.generate.params

> `readonly` **params**: `ZodObject`\<\{ `connectionId`: `ZodString`; `deadlineAt`: `ZodOptional`\<`ZodNumber`\>; `projectKey`: `ZodString`; `request`: `ZodObject`\<\{ `designSystemRef`: `ZodOptional`\<`ZodString`\>; `device`: `ZodOptional`\<`ZodEnum`\<\{ `AGNOSTIC`: `"AGNOSTIC"`; `DESKTOP`: `"DESKTOP"`; `MOBILE`: `"MOBILE"`; `TABLET`: `"TABLET"`; \}\>\>; `language`: `ZodEnum`\<\{ `en`: `"en"`; `fr`: `"fr"`; \}\>; `prompt`: `ZodString`; `reference`: `ZodOptional`\<`ZodUnion`\<readonly \[`ZodObject`\<\{ `remote`: ...; \}, `$strip`\>, `ZodObject`\<\{ `html`: ...; \}, `$strip`\>, `ZodObject`\<\{ `image`: ...; `mediaType`: ...; \}, `$strip`\>\]\>\>; `title`: `ZodOptional`\<`ZodString`\>; \}, `$strip`\>; \}, `$strip`\> = `mockupGenerateParamsSchema`

#### mockup.generate.result

> `readonly` **result**: `ZodDiscriminatedUnion`\<\[`ZodObject`\<\{ `files`: `ZodObject`\<\{ `designTokens`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodUnknown`\>\>; `device`: `ZodOptional`\<`ZodEnum`\<\{ `AGNOSTIC`: ...; `DESKTOP`: ...; `MOBILE`: ...; `TABLET`: ...; \}\>\>; `generatedBy`: `ZodOptional`\<`ZodString`\>; `height`: `ZodOptional`\<`ZodNumber`\>; `html`: `ZodOptional`\<`ZodString`\>; `image`: `ZodOptional`\<`ZodCustom`\<`Uint8Array`\<...\>, `Uint8Array`\<...\>\>\>; `imageMediaType`: `ZodOptional`\<`ZodEnum`\<\{ `image/jpeg`: ...; `image/png`: ...; \}\>\>; `kind`: `ZodEnum`\<\{ `html`: `"html"`; `image`: `"image"`; \}\>; `pixelRatio`: `ZodOptional`\<`ZodNumber`\>; `remote`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodUnion`\<...\>\>\>; `screenType`: `ZodOptional`\<`ZodString`\>; `theme`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodUnknown`\>\>; `width`: `ZodOptional`\<`ZodNumber`\>; \}, `$strip`\>; `providerNote`: `ZodOptional`\<`ZodString`\>; `recovered`: `ZodOptional`\<`ZodBoolean`\>; `status`: `ZodLiteral`\<`"delivered"`\>; \}, `$strip`\>, `ZodObject`\<\{ `detail`: `ZodOptional`\<`ZodString`\>; `status`: `ZodLiteral`\<`"empty"`\>; \}, `$strip`\>, `ZodObject`\<\{ `detail`: `ZodOptional`\<`ZodString`\>; `kind`: `ZodEnum`\<\{ `auth`: `"auth"`; `network`: `"network"`; `quota`: `"quota"`; `rejected`: `"rejected"`; `timeout`: `"timeout"`; `unavailable`: `"unavailable"`; `unreachable`: `"unreachable"`; \}\>; `status`: `ZodEnum`\<\{ `lost`: `"lost"`; `unavailable`: `"unavailable"`; \}\>; \}, `$strip`\>, `ZodObject`\<\{ `detail`: `ZodOptional`\<`ZodString`\>; `kind`: `ZodEnum`\<\{ `auth`: `"auth"`; `network`: `"network"`; `quota`: `"quota"`; `rejected`: `"rejected"`; `timeout`: `"timeout"`; `unavailable`: `"unavailable"`; `unreachable`: `"unreachable"`; \}\>; `refusal`: `ZodOptional`\<`ZodEnum`\<\{ `target_gone`: `"target_gone"`; `target_refused`: `"target_refused"`; \}\>\>; `status`: `ZodLiteral`\<`"failed"`\>; `uncertain`: `ZodOptional`\<`ZodBoolean`\>; \}, `$strip`\>\], `"status"`\> = `mockupOutcomeSchema`

#### mockup.importImage

> `readonly` **mockup.importImage**: `object`

An image becomes a screen at the provider (since 1.1).

#### mockup.importImage.params

> `readonly` **params**: `ZodObject`\<\{ `connectionId`: `ZodString`; `image`: `ZodCustom`\<`Uint8Array`\<`ArrayBufferLike`\>, `Uint8Array`\<`ArrayBufferLike`\>\>; `mediaType`: `ZodEnum`\<\{ `image/jpeg`: `"image/jpeg"`; `image/png`: `"image/png"`; \}\>; `projectKey`: `ZodString`; `title`: `ZodString`; `turnId`: `ZodOptional`\<`ZodString`\>; \}, `$strip`\> = `mockupImportImageParamsSchema`

#### mockup.importImage.result

> `readonly` **result**: `ZodDiscriminatedUnion`\<\[`ZodObject`\<\{ `remote`: `ZodRecord`\<`ZodString`, `ZodUnion`\<readonly \[`ZodString`, `ZodNumber`, `ZodBoolean`, `ZodNull`\]\>\>; `status`: `ZodEnum`\<\{ `cached`: `"cached"`; `imported`: `"imported"`; \}\>; \}, `$strip`\>, `ZodObject`\<\{ `status`: `ZodLiteral`\<`"route-unavailable"`\>; \}, `$strip`\>, `ZodObject`\<\{ `failure`: `ZodObject`\<\{ `kind`: `ZodString`; `reason`: `ZodOptional`\<`ZodString`\>; `status`: `ZodOptional`\<`ZodNumber`\>; \}, `$strip`\>; `status`: `ZodLiteral`\<`"failed"`\>; \}, `$strip`\>\], `"status"`\> = `mockupImportImageResultSchema`

#### mockup.newRemoteProject

> `readonly` **mockup.newRemoteProject**: `object`

Creates a remote project at the provider (since 1.0).

#### mockup.newRemoteProject.params

> `readonly` **params**: `ZodObject`\<\{ `connectionId`: `ZodString`; `projectKey`: `ZodString`; `title`: `ZodOptional`\<`ZodString`\>; \}, `$strip`\> = `mockupNewRemoteProjectParamsSchema`

#### mockup.newRemoteProject.result

> `readonly` **result**: `ZodObject`\<\{ `detail`: `ZodOptional`\<`ZodString`\>; `reason`: `ZodOptional`\<`ZodString`\>; `ref`: `ZodNullable`\<`ZodString`\>; \}, `$strip`\> = `mockupRefResultSchema`

#### mockup.openTurn

> `readonly` **mockup.openTurn**: `object`

The provider opens a host turn (since 1.1).

#### mockup.openTurn.params

> `readonly` **params**: `ZodObject`\<\{ `announce`: `ZodBoolean`; `connectionId`: `ZodString`; `language`: `ZodEnum`\<\{ `en`: `"en"`; `fr`: `"fr"`; \}\>; `mockups`: `ZodArray`\<`ZodObject`\<\{ `createdAt`: `ZodOptional`\<`ZodString`\>; `rejected`: `ZodOptional`\<`ZodBoolean`\>; `remote`: `ZodRecord`\<`ZodString`, `ZodUnion`\<readonly \[`ZodString`, `ZodNumber`, `ZodBoolean`, `ZodNull`\]\>\>; \}, `$strip`\>\>; `priorState`: `ZodOptional`\<`ZodString`\>; `projectKey`: `ZodString`; `projectTitle`: `ZodOptional`\<`ZodString`\>; \}, `$strip`\> = `mockupOpenTurnParamsSchema`

#### mockup.openTurn.result

> `readonly` **result**: `ZodDiscriminatedUnion`\<\[`ZodObject`\<\{ `account`: `ZodOptional`\<`ZodString`\>; `accountChanged`: `ZodOptional`\<`ZodBoolean`\>; `designSystemRef`: `ZodOptional`\<`ZodString`\>; `fallbackMinMs`: `ZodOptional`\<`ZodNumber`\>; `importAvailable`: `ZodOptional`\<`ZodBoolean`\>; `noRetryText`: `ZodOptional`\<`ZodString`\>; `notes`: `ZodOptional`\<`ZodArray`\<`ZodObject`\<\{ `detail`: `ZodOptional`\<...\>; `screenName`: `ZodString`; \}, `$strip`\>\>\>; `notices`: `ZodOptional`\<`ZodString`\>; `scope`: `ZodOptional`\<`ZodObject`\<\{ `accounts`: `ZodArray`\<`ZodString`\>; `project`: `ZodString`; \}, `$strip`\>\>; `status`: `ZodLiteral`\<`"ready"`\>; `turnId`: `ZodOptional`\<`ZodString`\>; `waitingText`: `ZodOptional`\<`ZodString`\>; \}, `$strip`\>, `ZodObject`\<\{ `announce`: `ZodOptional`\<`ZodBoolean`\>; `reason`: `ZodEnum`\<\{ `no_remote_project`: `"no_remote_project"`; `not_configured`: `"not_configured"`; `unreachable`: `"unreachable"`; \}\>; `report`: `ZodOptional`\<`ZodEnum`\<\{ `failed`: `"failed"`; `skipped`: `"skipped"`; \}\>\>; `reportDetail`: `ZodOptional`\<`ZodString`\>; `status`: `ZodLiteral`\<`"refused"`\>; `style`: `ZodOptional`\<`ZodEnum`\<\{ `emphasis`: `"emphasis"`; `warning`: `"warning"`; \}\>\>; `text`: `ZodString`; \}, `$strip`\>\], `"status"`\> = `mockupOpenTurnResultSchema`

#### mockup.recover

> `readonly` **mockup.recover**: `object`

Reads a screen back from the provider (since 1.0).

#### mockup.recover.params

> `readonly` **params**: `ZodObject`\<\{ `connectionId`: `ZodString`; `projectKey`: `ZodString`; `remote`: `ZodRecord`\<`ZodString`, `ZodUnion`\<readonly \[`ZodString`, `ZodNumber`, `ZodBoolean`, `ZodNull`\]\>\>; \}, `$strip`\> = `mockupRecoverParamsSchema`

#### mockup.recover.result

> `readonly` **result**: `ZodDiscriminatedUnion`\<\[`ZodObject`\<\{ `files`: `ZodObject`\<\{ `designTokens`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodUnknown`\>\>; `device`: `ZodOptional`\<`ZodEnum`\<\{ `AGNOSTIC`: ...; `DESKTOP`: ...; `MOBILE`: ...; `TABLET`: ...; \}\>\>; `generatedBy`: `ZodOptional`\<`ZodString`\>; `height`: `ZodOptional`\<`ZodNumber`\>; `html`: `ZodOptional`\<`ZodString`\>; `image`: `ZodOptional`\<`ZodCustom`\<`Uint8Array`\<...\>, `Uint8Array`\<...\>\>\>; `imageMediaType`: `ZodOptional`\<`ZodEnum`\<\{ `image/jpeg`: ...; `image/png`: ...; \}\>\>; `kind`: `ZodEnum`\<\{ `html`: `"html"`; `image`: `"image"`; \}\>; `pixelRatio`: `ZodOptional`\<`ZodNumber`\>; `remote`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodUnion`\<...\>\>\>; `screenType`: `ZodOptional`\<`ZodString`\>; `theme`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodUnknown`\>\>; `width`: `ZodOptional`\<`ZodNumber`\>; \}, `$strip`\>; `htmlNote`: `ZodOptional`\<`ZodString`\>; `providerNote`: `ZodOptional`\<`ZodString`\>; `status`: `ZodLiteral`\<`"delivered"`\>; \}, `$strip`\>, `ZodObject`\<\{ `detail`: `ZodOptional`\<`ZodString`\>; `kind`: `ZodEnum`\<\{ `auth`: `"auth"`; `network`: `"network"`; `quota`: `"quota"`; `rejected`: `"rejected"`; `timeout`: `"timeout"`; `unavailable`: `"unavailable"`; `unreachable`: `"unreachable"`; \}\>; `reason`: `ZodOptional`\<`ZodString`\>; `refusal`: `ZodOptional`\<`ZodEnum`\<\{ `target_gone`: `"target_gone"`; `target_refused`: `"target_refused"`; \}\>\>; `status`: `ZodLiteral`\<`"failed"`\>; \}, `$strip`\>\], `"status"`\> = `mockupRecoverResultSchema`

#### mockup.testConnection

> `readonly` **mockup.testConnection**: `object`

Tests the connection without any paid call (since 1.1).

#### mockup.testConnection.params

> `readonly` **params**: `ZodObject`\<\{ `connectionId`: `ZodString`; \}, `$strip`\> = `mockupTestConnectionParamsSchema`

#### mockup.testConnection.result

> `readonly` **result**: `ZodObject`\<\{ `detail`: `ZodOptional`\<`ZodString`\>; `state`: `ZodEnum`\<\{ `auth`: `"auth"`; `incompatible`: `"incompatible"`; `ok`: `"ok"`; `unreachable`: `"unreachable"`; \}\>; \}, `$strip`\> = `mockupTestConnectionResultSchema`
