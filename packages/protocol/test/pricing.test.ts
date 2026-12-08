import { describe, expect, it } from 'vitest';
import { estimateChatCost, modelCapabilitiesSchema } from '../src/index.js';

/** Cost estimation for a text call (protocol 1.1). */

const PRICING = {
  inputPerMTokUsd: 4,
  outputPerMTokUsd: 20,
  cachedInputPerMTokUsd: 0.2,
  cacheWritePerMTokUsd: 5,
};
const CAPS = {
  contextWindow: 1_000_000,
  maxOutput: 128_000,
  vision: true,
  tools: 'yes' as const,
  forcedToolChoice: 'no' as const,
  reasoning: true,
  promptCache: true,
  streaming: true,
};

describe('estimating the cost of a call', () => {
  it('the measured price wins; a model with no per-call cost is free; without a price, unknown', () => {
    expect(
      estimateChatCost({ pricing: PRICING }, { inputTokens: 10, outputTokens: 10, priceUsd: 0.5 }),
    ).toEqual({ kind: 'measured', usd: 0.5 });
    expect(
      estimateChatCost({ costPerCall: 'none' }, { inputTokens: 1_000, outputTokens: 1_000 }),
    ).toEqual({ kind: 'free' });
    expect(estimateChatCost({}, { inputTokens: 1_000, outputTokens: 1_000 })).toEqual({
      kind: 'unknown',
    });
    expect(
      estimateChatCost({ costPerCall: 'metered' }, { inputTokens: 1_000, outputTokens: 1_000 }),
    ).toEqual({ kind: 'unknown' });
  });

  it('cache reads and writes at their own price, in both input shapes', () => {
    // Anthropic's shape: 1,000 uncached tokens, 1M read, 10,000 written, 2,000 output.
    const anthropic = estimateChatCost(
      { pricing: PRICING },
      {
        inputTokens: 1_000,
        outputTokens: 2_000,
        cacheReadInputTokens: 1_000_000,
        cacheCreationInputTokens: 10_000,
        inputExcludesCache: true,
      },
    );
    expect(anthropic.kind).toBe('estimated');
    expect(anthropic.kind === 'estimated' && anthropic.usd).toBeCloseTo(
      0.004 + 0.2 + 0.05 + 0.04,
      9,
    );
    // Total input, cache included: the same call.
    const total = estimateChatCost(
      { pricing: PRICING },
      {
        inputTokens: 1_011_000,
        outputTokens: 2_000,
        cacheReadInputTokens: 1_000_000,
        cacheCreationInputTokens: 10_000,
      },
    );
    expect(total.kind === 'estimated' && total.usd).toBeCloseTo(0.294, 9);
    // Without a cache price: charged at the input price.
    const plain = estimateChatCost(
      { pricing: { inputPerMTokUsd: 1, outputPerMTokUsd: 2 } },
      { inputTokens: 1_000_000, outputTokens: 0, cacheReadInputTokens: 500_000 },
    );
    expect(plain.kind === 'estimated' && plain.usd).toBeCloseTo(1, 9);
  });

  it('price and per-call cost are optional in the capabilities; a 1.0 peer ignores them', () => {
    expect(
      modelCapabilitiesSchema.parse({ ...CAPS, pricing: PRICING, costPerCall: 'metered' }),
    ).toMatchObject({ pricing: PRICING, costPerCall: 'metered' });
    expect(modelCapabilitiesSchema.safeParse({ ...CAPS, costPerCall: 'free' }).success).toBe(false);
    expect(
      modelCapabilitiesSchema.safeParse({
        ...CAPS,
        pricing: { inputPerMTokUsd: -1, outputPerMTokUsd: 1 },
      }).success,
    ).toBe(false);
    expect(modelCapabilitiesSchema.parse(CAPS)).not.toHaveProperty('pricing');
  });
});
