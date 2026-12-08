[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / mockupRecoverParamsSchema

# Variable: mockupRecoverParamsSchema

> `const` **mockupRecoverParamsSchema**: `ZodObject`\<\{ `connectionId`: `ZodString`; `projectKey`: `ZodString`; `remote`: `ZodRecord`\<`ZodString`, `ZodUnion`\<readonly \[`ZodString`, `ZodNumber`, `ZodBoolean`, `ZodNull`\]\>\>; \}, `$strip`\>

The params of `mockup.recover` (related feature: `recover`): reads a screen
back from the provider, from its remote reference. The result is a
[MockupRecoverResult](../type-aliases/MockupRecoverResult.md).
