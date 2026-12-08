[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / mockupRequestSchema

# Variable: mockupRequestSchema

> `const` **mockupRequestSchema**: `ZodObject`\<\{ `designSystemRef`: `ZodOptional`\<`ZodString`\>; `device`: `ZodOptional`\<`ZodEnum`\<\{ `AGNOSTIC`: `"AGNOSTIC"`; `DESKTOP`: `"DESKTOP"`; `MOBILE`: `"MOBILE"`; `TABLET`: `"TABLET"`; \}\>\>; `language`: `ZodEnum`\<\{ `en`: `"en"`; `fr`: `"fr"`; \}\>; `prompt`: `ZodString`; `reference`: `ZodOptional`\<`ZodUnion`\<readonly \[`ZodObject`\<\{ `remote`: `ZodRecord`\<`ZodString`, `ZodUnion`\<readonly \[`ZodString`, `ZodNumber`, `ZodBoolean`, `ZodNull`\]\>\>; \}, `$strip`\>, `ZodObject`\<\{ `html`: `ZodString`; \}, `$strip`\>, `ZodObject`\<\{ `image`: `ZodCustom`\<`Uint8Array`\<`ArrayBufferLike`\>, `Uint8Array`\<`ArrayBufferLike`\>\>; `mediaType`: `ZodEnum`\<\{ `image/jpeg`: `"image/jpeg"`; `image/png`: `"image/png"`; \}\>; \}, `$strip`\>\]\>\>; `title`: `ZodOptional`\<`ZodString`\>; \}, `$strip`\>

What the host asks for: the composed prompt, the device, the visual identity.
