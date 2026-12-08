[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / probeObservedSchema

# Variable: probeObservedSchema

> `const` **probeObservedSchema**: `ZodObject`\<\{ `durationsMs`: `ZodRecord`\<`ZodEnum`\<\{ `forcedToolChoice`: `"forcedToolChoice"`; `tools`: `"tools"`; `vision`: `"vision"`; \}\> & `$partial`, `ZodNumber`\>; `forcedToolChoice`: `ZodEnum`\<\{ `no`: `"no"`; `unknown`: `"unknown"`; `yes`: `"yes"`; \}\>; `reasoning`: `ZodBoolean`; `tools`: `ZodEnum`\<\{ `no`: `"no"`; `unknown`: `"unknown"`; `yes`: `"yes"`; \}\>; `usage`: `ZodBoolean`; `vision`: `ZodEnum`\<\{ `no`: `"no"`; `unknown`: `"unknown"`; `yes`: `"yes"`; \}\>; \}, `$strip`\>

What a real probe observed: `yes`, `no`, or `unknown` when nothing is
proven; whether usage was returned, whether reasoning was seen, and the
duration of each check.
