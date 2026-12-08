[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / mockupGenerateParamsSchema

# Variable: mockupGenerateParamsSchema

> `const` **mockupGenerateParamsSchema**: `ZodObject`\<\{ `connectionId`: `ZodString`; `deadlineAt`: `ZodOptional`\<`ZodNumber`\>; `projectKey`: `ZodString`; `request`: `ZodObject`\<\{ `designSystemRef`: `ZodOptional`\<`ZodString`\>; `device`: `ZodOptional`\<`ZodEnum`\<\{ `AGNOSTIC`: `"AGNOSTIC"`; `DESKTOP`: `"DESKTOP"`; `MOBILE`: `"MOBILE"`; `TABLET`: `"TABLET"`; \}\>\>; `language`: `ZodEnum`\<\{ `en`: `"en"`; `fr`: `"fr"`; \}\>; `prompt`: `ZodString`; `reference`: `ZodOptional`\<`ZodUnion`\<readonly \[`ZodObject`\<\{ `remote`: `ZodRecord`\<`ZodString`, `ZodUnion`\<...\>\>; \}, `$strip`\>, `ZodObject`\<\{ `html`: `ZodString`; \}, `$strip`\>, `ZodObject`\<\{ `image`: `ZodCustom`\<`Uint8Array`\<...\>, `Uint8Array`\<...\>\>; `mediaType`: `ZodEnum`\<\{ `image/jpeg`: ...; `image/png`: ...; \}\>; \}, `$strip`\>\]\>\>; `title`: `ZodOptional`\<`ZodString`\>; \}, `$strip`\>; \}, `$strip`\>

The params of `mockup.generate` (related feature: `generate`): generates a
new screen. The result is a [MockupOutcome](../type-aliases/MockupOutcome.md) ([mockupOutcomeSchema](mockupOutcomeSchema.md)).
