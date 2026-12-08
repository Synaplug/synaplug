[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / mockupOutcomeSchema

# Variable: mockupOutcomeSchema

> `const` **mockupOutcomeSchema**: `ZodDiscriminatedUnion`\<\[`ZodObject`\<\{ `files`: `ZodObject`\<\{ `designTokens`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodUnknown`\>\>; `device`: `ZodOptional`\<`ZodEnum`\<\{ `AGNOSTIC`: `"AGNOSTIC"`; `DESKTOP`: `"DESKTOP"`; `MOBILE`: `"MOBILE"`; `TABLET`: `"TABLET"`; \}\>\>; `generatedBy`: `ZodOptional`\<`ZodString`\>; `height`: `ZodOptional`\<`ZodNumber`\>; `html`: `ZodOptional`\<`ZodString`\>; `image`: `ZodOptional`\<`ZodCustom`\<`Uint8Array`\<`ArrayBufferLike`\>, `Uint8Array`\<`ArrayBufferLike`\>\>\>; `imageMediaType`: `ZodOptional`\<`ZodEnum`\<\{ `image/jpeg`: `"image/jpeg"`; `image/png`: `"image/png"`; \}\>\>; `kind`: `ZodEnum`\<\{ `html`: `"html"`; `image`: `"image"`; \}\>; `pixelRatio`: `ZodOptional`\<`ZodNumber`\>; `remote`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodUnion`\<readonly \[`ZodString`, `ZodNumber`, `ZodBoolean`, `ZodNull`\]\>\>\>; `screenType`: `ZodOptional`\<`ZodString`\>; `theme`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodUnknown`\>\>; `width`: `ZodOptional`\<`ZodNumber`\>; \}, `$strip`\>; `providerNote`: `ZodOptional`\<`ZodString`\>; `recovered`: `ZodOptional`\<`ZodBoolean`\>; `status`: `ZodLiteral`\<`"delivered"`\>; \}, `$strip`\>, `ZodObject`\<\{ `detail`: `ZodOptional`\<`ZodString`\>; `status`: `ZodLiteral`\<`"empty"`\>; \}, `$strip`\>, `ZodObject`\<\{ `detail`: `ZodOptional`\<`ZodString`\>; `kind`: `ZodEnum`\<\{ `auth`: `"auth"`; `network`: `"network"`; `quota`: `"quota"`; `rejected`: `"rejected"`; `timeout`: `"timeout"`; `unavailable`: `"unavailable"`; `unreachable`: `"unreachable"`; \}\>; `status`: `ZodEnum`\<\{ `lost`: `"lost"`; `unavailable`: `"unavailable"`; \}\>; \}, `$strip`\>, `ZodObject`\<\{ `detail`: `ZodOptional`\<`ZodString`\>; `kind`: `ZodEnum`\<\{ `auth`: `"auth"`; `network`: `"network"`; `quota`: `"quota"`; `rejected`: `"rejected"`; `timeout`: `"timeout"`; `unavailable`: `"unavailable"`; `unreachable`: `"unreachable"`; \}\>; `refusal`: `ZodOptional`\<`ZodEnum`\<\{ `target_gone`: `"target_gone"`; `target_refused`: `"target_refused"`; \}\>\>; `status`: `ZodLiteral`\<`"failed"`\>; `uncertain`: `ZodOptional`\<`ZodBoolean`\>; \}, `$strip`\>\], `"status"`\>

The outcome of a generation or an edit. `unavailable` and `lost` stop the
batch with no retry (the provider cannot serve it, or a screen may have
been started and then lost); `failed` does not stop it, and `refusal` tells
the host whether the target is gone or was refused (a fallback is possible),
`uncertain` that a screen may have been created despite the failure (no
fallback: it would create a duplicate); `empty`: a response with no usable
screen.

The result of `mockup.generate` and `mockup.edit`, a union discriminated by
`status`. `detail` and `providerNote` are provider texts, at most 2,048
characters, in the request's `language`. There is no `cancelled` status on
the wire: cancellation is a host-side state. The batch and the fallback are
host concepts the package does not define.
