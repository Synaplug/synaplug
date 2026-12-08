/**
 * Cost estimation for a text call (protocol 1.1), so that a host can keep an
 * explicit budget from the very first cent: before the call (estimated
 * tokens) as well as after it (tokens from `usage`, when the connector does
 * not provide `usage.priceUsd`).
 *
 * - `costPerCall: 'none'`: no per-call cost (e.g. a local model);
 * - a declared price (`pricing`): the estimate, in US dollars;
 * - otherwise: unknown, which the host treats as paid at an unknown price;
 * - the measured price (`usage.priceUsd`) always takes precedence over the estimate.
 *
 * Tokens follow the shape of the protocol's `usage`: `inputTokens` includes
 * the cache, unless `inputExcludesCache` is set (Anthropic's shape); cache
 * reads are charged at `cachedInputPerMTokUsd` when given, otherwise at the
 * input price, and cache writes at `cacheWritePerMTokUsd` when given,
 * otherwise at the input price. Pure module.
 */

import type { ModelCapabilities } from './protocol.js';

/**
 * The token counts of one `ai.chat` call, with the field names of the
 * protocol's `usage` object (`usageSchema`): a host passes the `usage` of an
 * `ai.chat` result after the call, or its own token estimates before it.
 *
 * Unlike `usageSchema`, this interface is not validated: {@link estimateChatCost}
 * takes negative counts as 0 and does not detect inconsistent counts.
 */
export interface TokenCounts {
  /**
   * Input tokens. By default they include every input token, cache reads and
   * cache writes included; with `inputExcludesCache: true`, only the input
   * tokens that were neither read from nor written to the cache.
   */
  inputTokens: number;
  /** Output tokens. Whether they include reasoning tokens is not specified. */
  outputTokens: number;
  /**
   * Input tokens read from the cache; absent counts as 0. Charged at
   * `pricing.cachedInputPerMTokUsd`, or at `pricing.inputPerMTokUsd` when that
   * price is absent.
   */
  cacheReadInputTokens?: number;
  /**
   * Input tokens written to the cache; absent counts as 0. Charged at
   * `pricing.cacheWritePerMTokUsd`, or at `pricing.inputPerMTokUsd` when that
   * price is absent.
   */
  cacheCreationInputTokens?: number;
  /**
   * When `true`, `inputTokens` excludes the cache tokens, which are counted
   * only in `cacheReadInputTokens` and `cacheCreationInputTokens`
   * (Anthropic's shape). Absent: `inputTokens` includes them.
   */
  inputExcludesCache?: true;
  /**
   * Price measured by the connector, in US dollars: takes precedence over the
   * estimate, even over `costPerCall: 'none'`. Absent is not zero.
   */
  priceUsd?: number;
}

/**
 * The cost of one call, as {@link estimateChatCost} gives it:
 * - `measured`: the connector reported the price (`usd`, from `priceUsd`);
 * - `estimated`: computed from the declared `pricing` (`usd`, not rounded);
 * - `free`: the model has no per-call cost (`costPerCall: 'none'`);
 * - `unknown`: no measured price, no `costPerCall: 'none'` and no declared
 *   `pricing`; the host treats the call as paid at an unknown price.
 *
 * Every amount is in US dollars.
 */
export type CostEstimate =
  | { kind: 'measured'; usd: number }
  | { kind: 'estimated'; usd: number }
  | { kind: 'free' }
  | { kind: 'unknown' };

const PER_MTOK = 1_000_000;

/**
 * The cost of an `ai.chat` call, in US dollars, before the call (from
 * estimated token counts) or after it (from the returned `usage`).
 *
 * The first rule that matches applies:
 * 1. `tokens.priceUsd` is defined: `{ kind: 'measured', usd: tokens.priceUsd }`
 *    (a measured price of `0` stays `measured`);
 * 2. `capabilities.costPerCall` is `'none'`: `{ kind: 'free' }`, even when a
 *    `pricing` is declared;
 * 3. `capabilities.pricing` is absent: `{ kind: 'unknown' }` (also for
 *    `costPerCall: 'metered'`);
 * 4. otherwise `{ kind: 'estimated', usd }`, computed as follows:
 *    - `read` = `max(0, cacheReadInputTokens ?? 0)`;
 *    - `write` = `max(0, cacheCreationInputTokens ?? 0)`;
 *    - `plain` = `max(0, inputTokens)` when `inputExcludesCache` is `true`,
 *      otherwise `max(0, inputTokens - read - write)`;
 *    - `usd` = (`plain` × `inputPerMTokUsd` +
 *      `read` × (`cachedInputPerMTokUsd` ?? `inputPerMTokUsd`) +
 *      `write` × (`cacheWritePerMTokUsd` ?? `inputPerMTokUsd`) +
 *      `max(0, outputTokens)` × `outputPerMTokUsd`) / 1,000,000.
 *
 * The result is not rounded. Inputs are not validated: negative counts are
 * taken as 0, and in the total input shape, cache counts larger than
 * `inputTokens` give 0 plain input tokens while the cache tokens are still
 * charged. `reasoningTokens` is not used, and the price of generated images
 * is not covered.
 *
 * @param capabilities - The called model's `pricing` (US dollars per million
 *   tokens) and `costPerCall`, taken from its `ModelCapabilities`.
 * @param tokens - The token counts of the call, and the measured price when
 *   the connector reported one.
 * @returns The measured, estimated, free or unknown cost of the call.
 */
export function estimateChatCost(
  capabilities: Pick<ModelCapabilities, 'pricing' | 'costPerCall'>,
  tokens: TokenCounts,
): CostEstimate {
  if (tokens.priceUsd !== undefined) return { kind: 'measured', usd: tokens.priceUsd };
  if (capabilities.costPerCall === 'none') return { kind: 'free' };
  const pricing = capabilities.pricing;
  if (!pricing) return { kind: 'unknown' };
  const read = Math.max(0, tokens.cacheReadInputTokens ?? 0);
  const write = Math.max(0, tokens.cacheCreationInputTokens ?? 0);
  const plain = Math.max(
    0,
    tokens.inputExcludesCache === true ? tokens.inputTokens : tokens.inputTokens - read - write,
  );
  const usd =
    (plain * pricing.inputPerMTokUsd +
      read * (pricing.cachedInputPerMTokUsd ?? pricing.inputPerMTokUsd) +
      write * (pricing.cacheWritePerMTokUsd ?? pricing.inputPerMTokUsd) +
      Math.max(0, tokens.outputTokens) * pricing.outputPerMTokUsd) /
    PER_MTOK;
  return { kind: 'estimated', usd };
}
