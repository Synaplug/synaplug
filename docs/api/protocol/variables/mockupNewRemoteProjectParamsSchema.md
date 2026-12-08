[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / mockupNewRemoteProjectParamsSchema

# Variable: mockupNewRemoteProjectParamsSchema

> `const` **mockupNewRemoteProjectParamsSchema**: `ZodObject`\<\{ `connectionId`: `ZodString`; `projectKey`: `ZodString`; `title`: `ZodOptional`\<`ZodString`\>; \}, `$strip`\>

The params of `mockup.newRemoteProject` (related feature: `remote-project`):
creates a new remote project at the provider for the host's project. The
result is a [MockupRefResult](../type-aliases/MockupRefResult.md).
