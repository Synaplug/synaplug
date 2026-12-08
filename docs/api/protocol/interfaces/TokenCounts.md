[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / TokenCounts

# Interface: TokenCounts

The token counts of one `ai.chat` call, with the field names of the
protocol's `usage` object (`usageSchema`): a host passes the `usage` of an
`ai.chat` result after the call, or its own token estimates before it.

Unlike `usageSchema`, this interface is not validated: [estimateChatCost](../functions/estimateChatCost.md)
takes negative counts as 0 and does not detect inconsistent counts.

## Properties

### cacheCreationInputTokens?

> `optional` **cacheCreationInputTokens?**: `number`

Input tokens written to the cache; absent counts as 0. Charged at
`pricing.cacheWritePerMTokUsd`, or at `pricing.inputPerMTokUsd` when that
price is absent.

***

### cacheReadInputTokens?

> `optional` **cacheReadInputTokens?**: `number`

Input tokens read from the cache; absent counts as 0. Charged at
`pricing.cachedInputPerMTokUsd`, or at `pricing.inputPerMTokUsd` when that
price is absent.

***

### inputExcludesCache?

> `optional` **inputExcludesCache?**: `true`

When `true`, `inputTokens` excludes the cache tokens, which are counted
only in `cacheReadInputTokens` and `cacheCreationInputTokens`
(Anthropic's shape). Absent: `inputTokens` includes them.

***

### inputTokens

> **inputTokens**: `number`

Input tokens. By default they include every input token, cache reads and
cache writes included; with `inputExcludesCache: true`, only the input
tokens that were neither read from nor written to the cache.

***

### outputTokens

> **outputTokens**: `number`

Output tokens. Whether they include reasoning tokens is not specified.

***

### priceUsd?

> `optional` **priceUsd?**: `number`

Price measured by the connector, in US dollars: takes precedence over the
estimate, even over `costPerCall: 'none'`. Absent is not zero.
