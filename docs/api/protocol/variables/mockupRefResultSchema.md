[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / mockupRefResultSchema

# Variable: mockupRefResultSchema

> `const` **mockupRefResultSchema**: `ZodObject`\<\{ `detail`: `ZodOptional`\<`ZodString`\>; `reason`: `ZodOptional`\<`ZodString`\>; `ref`: `ZodNullable`\<`ZodString`\>; \}, `$strip`\>

The result of `mockup.applyDesignSystem` and `mockup.newRemoteProject`: a
reference at the provider, or `null` with a reason.
