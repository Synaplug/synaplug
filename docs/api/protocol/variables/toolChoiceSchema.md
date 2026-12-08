[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / toolChoiceSchema

# Variable: toolChoiceSchema

> `const` **toolChoiceSchema**: `ZodUnion`\<readonly \[`ZodEnum`\<\{ `auto`: `"auto"`; `none`: `"none"`; `required`: `"required"`; \}\>, `ZodObject`\<\{ `name`: `ZodString`; `type`: `ZodLiteral`\<`"function"`\>; \}, `$strip`\>\]\>

How the model must use the tools: one of the strings `auto`, `required` or
`none`, or `{ "type": "function", "name": … }` naming one function (name 1
to 256 characters). `required` and a named function are "forced" tool
choices, which the model capability `forcedToolChoice` covers.
