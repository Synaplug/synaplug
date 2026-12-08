[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / mockupApplyDesignSystemParamsSchema

# Variable: mockupApplyDesignSystemParamsSchema

> `const` **mockupApplyDesignSystemParamsSchema**: `ZodObject`\<\{ `brief`: `ZodRecord`\<`ZodString`, `ZodUnknown`\>; `connectionId`: `ZodString`; `projectKey`: `ZodString`; \}, `$strip`\>

The params of `mockup.applyDesignSystem` (related feature:
`design-system.remote`), which stores a design system at the provider:
`brief` is the validated visual brief, an opaque JSON object defined by the
host. The result is a [MockupRefResult](../type-aliases/MockupRefResult.md), whose `ref` a request's
`designSystemRef` then carries.
