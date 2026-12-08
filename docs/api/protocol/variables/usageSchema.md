[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / usageSchema

# Variable: usageSchema

> `const` **usageSchema**: `ZodObject`\<\{ `cacheCreationInputTokens`: `ZodOptional`\<`ZodNumber`\>; `cacheReadInputTokens`: `ZodOptional`\<`ZodNumber`\>; `inputExcludesCache`: `ZodOptional`\<`ZodLiteral`\<`true`\>\>; `inputTokens`: `ZodNumber`; `outputTokens`: `ZodNumber`; `priceUsd`: `ZodOptional`\<`ZodNumber`\>; `reasoningTokens`: `ZodOptional`\<`ZodNumber`\>; \}, `$strip`\>

What an `ai.chat` call consumed. Token counts are integers ≥ 0.

`inputTokens` includes the cache tokens (`cacheReadInputTokens` and
`cacheCreationInputTokens`) unless `inputExcludesCache` is `true`, which is
how [estimateChatCost](../functions/estimateChatCost.md) reads the counters.
