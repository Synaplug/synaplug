[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / mockupEditParamsSchema

# Variable: mockupEditParamsSchema

> `const` **mockupEditParamsSchema**: `ZodObject`\<\{ `connectionId`: `ZodString`; `deadlineAt`: `ZodOptional`\<`ZodNumber`\>; `projectKey`: `ZodString`; `request`: `ZodObject`\<\{ `designSystemRef`: `ZodOptional`\<`ZodString`\>; `device`: `ZodOptional`\<`ZodEnum`\<\{ `AGNOSTIC`: `"AGNOSTIC"`; `DESKTOP`: `"DESKTOP"`; `MOBILE`: `"MOBILE"`; `TABLET`: `"TABLET"`; \}\>\>; `language`: `ZodEnum`\<\{ `en`: `"en"`; `fr`: `"fr"`; \}\>; `prompt`: `ZodString`; `reference`: `ZodOptional`\<`ZodUnion`\<readonly \[`ZodObject`\<\{ `remote`: `ZodRecord`\<`ZodString`, `ZodUnion`\<...\>\>; \}, `$strip`\>, `ZodObject`\<\{ `html`: `ZodString`; \}, `$strip`\>, `ZodObject`\<\{ `image`: `ZodCustom`\<`Uint8Array`\<...\>, `Uint8Array`\<...\>\>; `mediaType`: `ZodEnum`\<\{ `image/jpeg`: ...; `image/png`: ...; \}\>; \}, `$strip`\>\]\>\>; `title`: `ZodOptional`\<`ZodString`\>; \}, `$strip`\>; `target`: `ZodUnion`\<readonly \[`ZodObject`\<\{ `remote`: `ZodRecord`\<`ZodString`, `ZodUnion`\<readonly \[`ZodString`, `ZodNumber`, `ZodBoolean`, `ZodNull`\]\>\>; \}, `$strip`\>, `ZodObject`\<\{ `image`: `ZodCustom`\<`Uint8Array`\<`ArrayBufferLike`\>, `Uint8Array`\<`ArrayBufferLike`\>\>; `mediaType`: `ZodEnum`\<\{ `image/jpeg`: `"image/jpeg"`; `image/png`: `"image/png"`; \}\>; \}, `$strip`\>\]\>; \}, `$strip`\>

The params of `mockup.edit` (related features: `edit.remote`, `edit.image`):
edits an existing screen. The fields of `mockup.generate`, plus `target`. The
result is a [MockupOutcome](../type-aliases/MockupOutcome.md); a `failed` outcome with `refusal` tells the
host whether the target is gone or was refused.
