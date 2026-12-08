[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / mockupOpenTurnResultSchema

# Variable: mockupOpenTurnResultSchema

> `const` **mockupOpenTurnResultSchema**: `ZodDiscriminatedUnion`\<\[`ZodObject`\<\{ `account`: `ZodOptional`\<`ZodString`\>; `accountChanged`: `ZodOptional`\<`ZodBoolean`\>; `designSystemRef`: `ZodOptional`\<`ZodString`\>; `fallbackMinMs`: `ZodOptional`\<`ZodNumber`\>; `importAvailable`: `ZodOptional`\<`ZodBoolean`\>; `noRetryText`: `ZodOptional`\<`ZodString`\>; `notes`: `ZodOptional`\<`ZodArray`\<`ZodObject`\<\{ `detail`: `ZodOptional`\<`ZodString`\>; `screenName`: `ZodString`; \}, `$strip`\>\>\>; `notices`: `ZodOptional`\<`ZodString`\>; `scope`: `ZodOptional`\<`ZodObject`\<\{ `accounts`: `ZodArray`\<`ZodString`\>; `project`: `ZodString`; \}, `$strip`\>\>; `status`: `ZodLiteral`\<`"ready"`\>; `turnId`: `ZodOptional`\<`ZodString`\>; `waitingText`: `ZodOptional`\<`ZodString`\>; \}, `$strip`\>, `ZodObject`\<\{ `announce`: `ZodOptional`\<`ZodBoolean`\>; `reason`: `ZodEnum`\<\{ `no_remote_project`: `"no_remote_project"`; `not_configured`: `"not_configured"`; `unreachable`: `"unreachable"`; \}\>; `report`: `ZodOptional`\<`ZodEnum`\<\{ `failed`: `"failed"`; `skipped`: `"skipped"`; \}\>\>; `reportDetail`: `ZodOptional`\<`ZodString`\>; `status`: `ZodLiteral`\<`"refused"`\>; `style`: `ZodOptional`\<`ZodEnum`\<\{ `emphasis`: `"emphasis"`; `warning`: `"warning"`; \}\>\>; `text`: `ZodString`; \}, `$strip`\>\], `"status"`\>

The result of `mockup.openTurn`. The text fields (`notices`, `waitingText`,
`noRetryText`, `text`) and the `report` and `style` fields are host-rendered
hints: the host decides whether and how to show them.

A union discriminated by `status`: `ready` with what the host needs for the
turn, or `refused`.
