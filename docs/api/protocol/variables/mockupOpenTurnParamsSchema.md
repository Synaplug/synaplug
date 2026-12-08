[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / mockupOpenTurnParamsSchema

# Variable: mockupOpenTurnParamsSchema

> `const` **mockupOpenTurnParamsSchema**: `ZodObject`\<\{ `announce`: `ZodBoolean`; `connectionId`: `ZodString`; `language`: `ZodEnum`\<\{ `en`: `"en"`; `fr`: `"fr"`; \}\>; `mockups`: `ZodArray`\<`ZodObject`\<\{ `createdAt`: `ZodOptional`\<`ZodString`\>; `rejected`: `ZodOptional`\<`ZodBoolean`\>; `remote`: `ZodRecord`\<`ZodString`, `ZodUnion`\<readonly \[`ZodString`, `ZodNumber`, `ZodBoolean`, `ZodNull`\]\>\>; \}, `$strip`\>\>; `priorState`: `ZodOptional`\<`ZodString`\>; `projectKey`: `ZodString`; `projectTitle`: `ZodOptional`\<`ZodString`\>; \}, `$strip`\>

`mockup.openTurn` (`turn` flag): the provider opens a host turn.
The host passes what it knows about the project WITHOUT its path: the
folder's display name (title of a remote project to create), the remote
references of the mockups already written (clues to a lost remote project,
mockups made unreachable by a change), and, once, an opaque prior state
supplied by the host for this provider (`priorState`, raw text, to adopt if
the provider has nothing for this project). `language` is the same closed
list as in `mockupRequestSchema`. `announce`: false when the turn is opened
outside the host's design flow (no notice is marked as shown).

A turn is a unit of work of the host that may contain several mockup
requests; no method closes it. The result is a [MockupOpenTurnResult](../type-aliases/MockupOpenTurnResult.md).
