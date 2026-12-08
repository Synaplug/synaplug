[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / mockupTestConnectionParamsSchema

# Variable: mockupTestConnectionParamsSchema

> `const` **mockupTestConnectionParamsSchema**: `ZodObject`\<\{ `connectionId`: `ZodString`; \}, `$strip`\>

The params of `mockup.testConnection` (`test-connection` flag): tests the
connection, without any paid call. Unlike `ai.testConnection`, there is no
`draft`, so a connection not saved yet cannot be tested this way;
`connectionId` (1 to 256 characters) is the connection to test. The result is
a [MockupTestConnectionResult](../type-aliases/MockupTestConnectionResult.md).
