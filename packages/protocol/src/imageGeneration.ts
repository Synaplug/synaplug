/**
 * Image generation, a compatible addition in Synaplug protocol 1.1: a
 * CAPABILITY of a model in the `ai.chat` family, not a separate family.
 *
 * - the model declares it in its capabilities (`imageGeneration`), and a model
 *   that serves ONLY images says so with `text: false`;
 * - the connector declares the `image-generation` feature (and `image-edit` for
 *   editing) in the `ai.chat` family of its manifest: only then does the host
 *   call `ai.generateImage` and `ai.editImage`; a missing method answers
 *   `METHOD_NOT_FOUND`;
 * - bytes travel as `Uint8Array`, like those of `design.mockup`; the host is
 *   expected to validate all of them (25 MiB, PNG or JPEG read from the header,
 *   40 megapixels before any decoding, re-encoding) before any use. The
 *   package performs none of these checks beyond the type and the 25 MiB
 *   bound, and a connector cannot assume that a given host performs them;
 * - a moderation refusal has NO class of its own: the connector returns
 *   `kind: 'INVALID_REQUEST'` with `providerCode: 'content_policy_violation'`,
 *   which the host is expected to classify as "policy", with no retry;
 * - the price (`priceUsd`) is never made up: absent is not zero.
 *
 * Compatibility: sizes, qualities, formats and backgrounds are bounded
 * strings, never closed lists, so that a new value passes through an older
 * peer (a value outside a closed list would be a failure there).
 *
 * Pure module: `zod` and its sibling files only.
 */

import { z } from 'zod';
import { MOCKUP_LIMITS, imageBytesSchema } from './mockup.js';

/**
 * The `ai.chat` features that enable the two methods.
 *
 * A connector lists them in the `features` of its `ai.chat` capability
 * declaration: the host calls `ai.generateImage` only on a connector that
 * declares `image-generation`, and `ai.editImage` only on one that declares
 * `image-edit`. The package exports no function that reads these features.
 */
export const AI_CHAT_IMAGE_FEATURES = {
  /** `image-generation`: enables `ai.generateImage`. */
  generation: 'image-generation',
  /**
   * `image-edit`: enables `ai.editImage`; editing also requires
   * `supportsEdit: true` on the model.
   */
  edit: 'image-edit',
} as const;

/**
 * The named bounds of image generation. String lengths count characters
 * (Unicode code points), as the zod schemas do. Each single image is also
 * bounded by `MOCKUP_LIMITS.imageBytes`: 26,214,400 bytes (25 MiB).
 */
export const IMAGE_GENERATION_LIMITS = {
  /**
   * 65,536 characters (code points), defined as `MOCKUP_LIMITS.promptChars`:
   * the length of `prompt` (1 to 65,536) and of `revisedPrompt`.
   */
  promptChars: MOCKUP_LIMITS.promptChars,
  /**
   * Images requested or returned by one call: 16 elements. It bounds `n`, the
   * capability's `maxImagesPerCall`, the `images` of a result and
   * `usage.images`.
   */
  imagesPerCall: 16,
  /**
   * Reference images of one call: 16 elements. It bounds `references` and the
   * capability's `maxReferenceImages`.
   */
  referenceImages: 16,
  /**
   * All reference images of one call, combined: 67,108,864 bytes (64 MiB),
   * the sum of their `byteLength` (message `reference images too large in
   * total`). The image to edit of `ai.editImage` does not count toward it.
   */
  referenceBytes: 64 * 1024 * 1024,
  /**
   * All images returned by one call, combined: 134,217,728 bytes (128 MiB),
   * the sum of their `byteLength` (message `images too large in total`).
   */
  resultBytes: 128 * 1024 * 1024,
  /**
   * Values listed by a capability: 32 elements, for `sizes` (1 to 32),
   * `qualities` and `outputFormats` (0 to 32).
   */
  listedValues: 32,
  /** Entries of the capability's `priceUsd`: 128 elements. */
  prices: 128,
} as const;

/** A setting value (size `1024x1024`, `auto`, `16:9`, quality `high`, format `png`, background `transparent`). */
const settingValue = z.string().regex(/^[a-z0-9:x._-]{1,32}$/i);
const listed = z.array(settingValue).max(IMAGE_GENERATION_LIMITS.listedValues);

/**
 * The price of one image, by size and quality (quality absent: the only one this model has).
 *
 * The declared price is never made up: an absent `priceUsd` in the capability
 * means an unknown price, not zero.
 */
export const imagePriceSchema = z.object({
  /**
   * The size this price applies to: a setting value (1 to 32 characters among
   * ASCII letters, digits, `:`, `.`, `_` and `-`, case-insensitive).
   */
  size: settingValue,
  /**
   * The quality this price applies to, a setting value. Absent: the only
   * quality this model has.
   */
  quality: settingValue.optional(),
  /** The price of one image, in US dollars: a number from 0 to 1,000. */
  usd: z.number().nonnegative().max(1_000),
});

/**
 * A model's "image generation" capability, in `ModelCapabilities.imageGeneration`.
 *
 * When the field is absent, the model does not generate images; a model that
 * produces only images also sets `text: false` in its capabilities. Sizes,
 * qualities and output formats are setting values (1 to 32 characters among
 * ASCII letters, digits, `:`, `.`, `_` and `-`, case-insensitive), bounded
 * strings rather than closed lists, so that a new value passes through an
 * older peer.
 */
export const imageGenerationCapabilitySchema = z.object({
  /** The accepted values of `size`: 1 to 32 setting values. */
  sizes: listed.min(1),
  /** The accepted values of `quality`: 0 to 32 setting values. */
  qualities: listed,
  /** The accepted values of `outputFormat`: 0 to 32 setting values. */
  outputFormats: listed,
  /** The model can produce a transparent background. */
  supportsTransparency: z.boolean(),
  /** Editing a given image (`ai.editImage`), if the connector also declares `image-edit`. */
  supportsEdit: z.boolean(),
  /** The model can return several images for one call. */
  supportsMultipleOutputs: z.boolean(),
  /** The most images one call may request: an integer from 1 to 16. */
  maxImagesPerCall: z.number().int().min(1).max(IMAGE_GENERATION_LIMITS.imagesPerCall),
  /**
   * The approximate duration of one call, in seconds: a number from 0 to
   * 3,600. Its meaning beyond "approximate" is not specified.
   */
  approxLatencySeconds: z.number().nonnegative().max(3_600),
  /** Reference images accepted per call; absent: none. An integer from 0 to 16. */
  maxReferenceImages: z
    .number()
    .int()
    .min(0)
    .max(IMAGE_GENERATION_LIMITS.referenceImages)
    .optional(),
  /**
   * Absent: unknown price (never zero). The price of one image by size and
   * quality ({@link imagePriceSchema}), at most 128 entries.
   */
  priceUsd: z.array(imagePriceSchema).max(IMAGE_GENERATION_LIMITS.prices).optional(),
});
/** Inferred type of {@link imageGenerationCapabilitySchema}. */
export type ImageGenerationCapability = z.infer<typeof imageGenerationCapabilitySchema>;

const id = z.string().min(1).max(256);

const totalBytes = (images: readonly Uint8Array[] | undefined) =>
  (images ?? []).reduce((sum, image) => sum + image.byteLength, 0);

const imageGenerationFields = {
  /** The connection to use: 1 to 256 characters. */
  connectionId: id,
  /** The model id, as listed by `ai.listModels`: 1 to 256 characters. */
  model: id,
  /** The text prompt: 1 to 65,536 characters (`IMAGE_GENERATION_LIMITS.promptChars`). */
  prompt: z.string().min(1).max(IMAGE_GENERATION_LIMITS.promptChars),
  /** The requested size, a setting value (`1024x1024`, `auto`, `16:9`…). */
  size: settingValue,
  /** The requested quality, a setting value (`high`…). */
  quality: settingValue.optional(),
  /** The requested output format, a setting value (`png`…). */
  outputFormat: settingValue.optional(),
  /** The requested background, a setting value (`transparent`…). */
  background: settingValue.optional(),
  /** The number of images requested: an integer from 1 to 16. */
  n: z.number().int().min(1).max(IMAGE_GENERATION_LIMITS.imagesPerCall),
  /**
   * Reference images: at most 16, each a `Uint8Array` of at most 26,214,400
   * bytes, and at most 67,108,864 bytes (64 MiB) combined
   * (`IMAGE_GENERATION_LIMITS.referenceBytes`).
   */
  references: z
    .array(imageBytesSchema)
    .max(IMAGE_GENERATION_LIMITS.referenceImages)
    .refine(
      (images) => totalBytes(images) <= IMAGE_GENERATION_LIMITS.referenceBytes,
      'reference images too large in total',
    )
    .optional(),
  /**
   * A seed for the provider: an integer from 0 to 9,007,199,254,740,991
   * (`Number.MAX_SAFE_INTEGER`). Its meaning is not specified.
   */
  seed: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER).optional(),
};

/**
 * The params of `ai.generateImage`, sent by the host to the connector:
 * generates `n` images from a prompt. The host calls it only on a connector
 * that declares the `image-generation` feature; a connector without the method
 * answers `METHOD_NOT_FOUND`. The result is a {@link GenerateImageResult}.
 *
 * The schema does not tie the params to the model's capability (listed sizes,
 * `maxImagesPerCall`, `maxReferenceImages`, transparency). A provider failure
 * is a `PROVIDER_ERROR`; a moderation refusal has no class of its own: the
 * connector returns `kind: 'INVALID_REQUEST'` with
 * `providerCode: 'content_policy_violation'`, which the host is expected to
 * classify as a policy refusal, with no retry.
 */
export const generateImageParamsSchema = z.object(imageGenerationFields);
/** Inferred type of {@link generateImageParamsSchema}. */
export type GenerateImageParams = z.infer<typeof generateImageParamsSchema>;

/**
 * Same shape, with the image to edit.
 *
 * The params of `ai.editImage`, sent by the host to the connector: edits a
 * given image according to a prompt. Every field of
 * {@link generateImageParamsSchema}, with the same bounds, plus `image`. The
 * host calls it only on a connector that declares the `image-edit` feature;
 * the model must also have `supportsEdit: true`. The result is a
 * {@link GenerateImageResult}; errors, moderation refusals included, are those
 * of `ai.generateImage`.
 */
export const editImageParamsSchema = z.object({
  ...imageGenerationFields,
  /**
   * The image to edit: a `Uint8Array` of at most 26,214,400 bytes. It does not
   * count toward the 64 MiB bound of `references`.
   */
  image: imageBytesSchema,
});
/** Inferred type of {@link editImageParamsSchema}. */
export type EditImageParams = z.infer<typeof editImageParamsSchema>;

/**
 * A returned image: its bytes and the type the connector announces.
 *
 * Before any use, the host is expected to validate every image it receives:
 * the format re-read from the file header (only PNG and JPEG accepted), an image
 * over 40 megapixels refused before any decoding, and the image re-encoded.
 * The schema checks only the type and the 25 MiB bound: the package performs
 * none of these checks, and a connector cannot assume that a given host
 * performs them.
 */
export const generatedImageSchema = z.object({
  /** The image file: a `Uint8Array` of at most 26,214,400 bytes ({@link imageBytesSchema}). */
  data: imageBytesSchema,
  /**
   * The media type the connector announces, matching
   * `^image\/[a-z0-9.+-]{1,32}$`. The host is expected to re-read the header.
   */
  mediaType: z.string().regex(/^image\/[a-z0-9.+-]{1,32}$/),
});

/** What an image call consumed, in a {@link GenerateImageResult}. */
export const imageUsageSchema = z.object({
  /**
   * The number of images billed or produced: an integer from 0 to 16. Which of
   * the two is not specified.
   */
  images: z.number().int().nonnegative().max(IMAGE_GENERATION_LIMITS.imagesPerCall),
  /**
   * Absent is not zero. The price of the call in US dollars, when the
   * connector knows it: a number from 0 to 1,000,000.
   */
  priceUsd: z.number().nonnegative().max(1_000_000).optional(),
});

/** The result of `ai.generateImage` and `ai.editImage`. */
export const generateImageResultSchema = z.object({
  /**
   * The returned images: at most 16, and at most 134,217,728 bytes (128 MiB)
   * combined (`IMAGE_GENERATION_LIMITS.resultBytes`). An empty array is
   * accepted; its meaning is not specified.
   */
  images: z
    .array(generatedImageSchema)
    .max(IMAGE_GENERATION_LIMITS.imagesPerCall)
    .refine(
      (images) =>
        totalBytes(images.map((image) => image.data)) <= IMAGE_GENERATION_LIMITS.resultBytes,
      'images too large in total',
    ),
  /** A revised prompt reported by the connector: at most 65,536 characters. */
  revisedPrompt: z.string().max(IMAGE_GENERATION_LIMITS.promptChars).optional(),
  /** What the call consumed. */
  usage: imageUsageSchema,
});
/** Inferred type of {@link generateImageResultSchema}. */
export type GenerateImageResult = z.infer<typeof generateImageResultSchema>;

/**
 * Maps each image method of the `ai.chat` family to its params and result
 * schemas; `REQUEST_SCHEMAS` includes this map. Both methods are requests from
 * the host to the connector, new in protocol 1.1.
 */
export const IMAGE_REQUEST_SCHEMAS = {
  /** Generates images from a prompt (feature `image-generation`). */
  'ai.generateImage': { params: generateImageParamsSchema, result: generateImageResultSchema },
  /** Edits a given image according to a prompt (feature `image-edit`). */
  'ai.editImage': { params: editImageParamsSchema, result: generateImageResultSchema },
} as const;
