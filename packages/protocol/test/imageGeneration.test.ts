import { describe, expect, it } from 'vitest';
import {
  editImageParamsSchema,
  generateImageParamsSchema,
  generateImageResultSchema,
  imageGenerationCapabilitySchema,
  modelCapabilitiesSchema,
} from '../src/index.js';

/** The image generation schemas (protocol 1.1). */

const capability = {
  sizes: ['1024x1024', 'auto', '16:9'],
  qualities: ['low', 'high'],
  outputFormats: ['png'],
  supportsTransparency: false,
  supportsEdit: true,
  supportsMultipleOutputs: false,
  maxImagesPerCall: 1,
  approxLatencySeconds: 30,
};

describe('image generation: schemas', () => {
  it('the capability is optional in ModelCapabilities, like `text`', () => {
    const base = {
      contextWindow: 1,
      maxOutput: 1,
      vision: false,
      tools: 'no',
      forcedToolChoice: 'no',
      reasoning: false,
      promptCache: false,
      streaming: false,
    };
    expect(modelCapabilitiesSchema.safeParse(base).success).toBe(true);
    expect(
      modelCapabilitiesSchema.safeParse({ ...base, text: false, imageGeneration: capability })
        .success,
    ).toBe(true);
  });

  it('sizes, qualities and formats are bounded strings, never a closed list', () => {
    expect(
      imageGenerationCapabilitySchema.safeParse({ ...capability, outputFormats: ['avif-2030'] })
        .success,
    ).toBe(true);
    expect(imageGenerationCapabilitySchema.safeParse({ ...capability, sizes: [] }).success).toBe(
      false,
    );
    expect(
      imageGenerationCapabilitySchema.safeParse({ ...capability, sizes: ['<script>'] }).success,
    ).toBe(false);
    expect(
      imageGenerationCapabilitySchema.safeParse({
        ...capability,
        priceUsd: [{ size: '1024x1024', usd: -1 }],
      }).success,
    ).toBe(false);
  });

  it('bytes travel as Uint8Array, never as text, and the image to edit is required', () => {
    const params = { connectionId: 'c', model: 'm', prompt: 'p', size: 'auto', n: 1 };
    expect(
      generateImageParamsSchema.safeParse({ ...params, references: [new Uint8Array(4)] }).success,
    ).toBe(true);
    expect(generateImageParamsSchema.safeParse({ ...params, references: ['aGk='] }).success).toBe(
      false,
    );
    expect(generateImageParamsSchema.safeParse({ ...params, n: 17 }).success).toBe(false);
    expect(editImageParamsSchema.safeParse(params).success).toBe(false);
    expect(editImageParamsSchema.safeParse({ ...params, image: new Uint8Array(4) }).success).toBe(
      true,
    );
  });

  it('the result requires usage, and the price stays optional', () => {
    const images = [{ data: new Uint8Array(4), mediaType: 'image/png' }];
    expect(generateImageResultSchema.safeParse({ images }).success).toBe(false);
    expect(generateImageResultSchema.safeParse({ images, usage: { images: 1 } }).success).toBe(
      true,
    );
    expect(
      generateImageResultSchema.safeParse({
        images: [{ ...images[0], mediaType: 'text/html' }],
        usage: { images: 1 },
      }).success,
    ).toBe(false);
  });
});
