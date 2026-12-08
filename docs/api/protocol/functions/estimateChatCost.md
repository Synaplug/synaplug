[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / estimateChatCost

# Function: estimateChatCost()

> **estimateChatCost**(`capabilities`, `tokens`): [`CostEstimate`](../type-aliases/CostEstimate.md)

The cost of an `ai.chat` call, in US dollars, before the call (from
estimated token counts) or after it (from the returned `usage`).

The first rule that matches applies:
1. `tokens.priceUsd` is defined: `{ kind: 'measured', usd: tokens.priceUsd }`
   (a measured price of `0` stays `measured`);
2. `capabilities.costPerCall` is `'none'`: `{ kind: 'free' }`, even when a
   `pricing` is declared;
3. `capabilities.pricing` is absent: `{ kind: 'unknown' }` (also for
   `costPerCall: 'metered'`);
4. otherwise `{ kind: 'estimated', usd }`, computed as follows:
   - `read` = `max(0, cacheReadInputTokens ?? 0)`;
   - `write` = `max(0, cacheCreationInputTokens ?? 0)`;
   - `plain` = `max(0, inputTokens)` when `inputExcludesCache` is `true`,
     otherwise `max(0, inputTokens - read - write)`;
   - `usd` = (`plain` × `inputPerMTokUsd` +
     `read` × (`cachedInputPerMTokUsd` ?? `inputPerMTokUsd`) +
     `write` × (`cacheWritePerMTokUsd` ?? `inputPerMTokUsd`) +
     `max(0, outputTokens)` × `outputPerMTokUsd`) / 1,000,000.

The result is not rounded. Inputs are not validated: negative counts are
taken as 0, and in the total input shape, cache counts larger than
`inputTokens` give 0 plain input tokens while the cache tokens are still
charged. `reasoningTokens` is not used, and the price of generated images
is not covered.

## Parameters

### capabilities

`Pick`\<[`ModelCapabilities`](../type-aliases/ModelCapabilities.md), `"pricing"` \| `"costPerCall"`\>

The called model's `pricing` (US dollars per million
  tokens) and `costPerCall`, taken from its `ModelCapabilities`.

### tokens

[`TokenCounts`](../interfaces/TokenCounts.md)

The token counts of the call, and the measured price when
  the connector reported one.

## Returns

[`CostEstimate`](../type-aliases/CostEstimate.md)

The measured, estimated, free or unknown cost of the call.
