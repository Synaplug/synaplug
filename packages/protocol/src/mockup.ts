/**
 * The `design.mockup` v1 family of the Synaplug protocol: a mockup provider
 * (a remote design service, an image generator, a frame importer) as seen by
 * the host.
 *
 * Division of roles: the connector talks to the provider (account, remote
 * project, polling, downloads with the key) and returns RAW files; the host
 * composes the prompt, is expected to VALIDATE everything that comes back
 * (image: header, 25 MiB, 40 megapixels, decoding, PNG, thumbnail; HTML:
 * 5 MiB, renderable), and writes the mockup's folder and its metadata. The
 * package performs none of these checks beyond the size bounds of the schemas,
 * and a connector cannot assume that a given host performs them.
 *
 * Capabilities: declared by the family's `features` in the manifest
 * (`mockupCapabilitiesOf`) and read back at load time; an inconsistent set
 * gets the family rejected, never guessed.
 *
 * Pure module: `zod` and its sibling files only.
 */

import { z } from 'zod';

/**
 * The name of the mockup family, `design.mockup` (version 1), as a connector
 * declares it in the `capabilities` of its manifest.
 */
export const MOCKUP_FAMILY = 'design.mockup' as const;

// ── Limits ────────────────────────────────────────────────────────────────────

/**
 * The named bounds of the `design.mockup` family. String lengths count
 * characters (Unicode code points), as the zod schemas do; the serialized
 * sizes (`remoteJsonChars`, `themeJsonChars`) count the UTF-16 code units of
 * the compact JSON text (`JSON.stringify(value).length`).
 */
export const MOCKUP_LIMITS = {
  /**
   * One image received from a provider: 26,214,400 bytes (25 MiB), the
   * `byteLength` bound of {@link imageBytesSchema}. It applies to every image of
   * the family (`files.image`, `reference.image`, `target.image`, the image of
   * `mockup.importImage`) and to every image of image generation in `ai.chat`.
   */
  imageBytes: 25 * 1024 * 1024,
  /**
   * The HTML code of one screen: 5,242,880 characters (code points), for
   * `files.html` and `reference.html`.
   */
  htmlChars: 5 * 1024 * 1024,
  /**
   * The prompt of a mockup request (`request.prompt`): 65,536 characters (code
   * points). Image generation reuses it for its own prompts
   * (`IMAGE_GENERATION_LIMITS.promptChars`).
   */
  promptChars: 64 * 1024,
  /**
   * An opaque reference to the provider (`RemoteRef`), serialized: 16,384
   * serialized characters (UTF-16 code units of `JSON.stringify`). Checked by
   * a refinement of {@link remoteRefSchema} (message `reference too large`).
   */
  remoteJsonChars: 16 * 1024,
  /**
   * Theme rendered by the provider, serialized: 65,536 serialized characters
   * (UTF-16 code units of `JSON.stringify`). The same bound applies to every
   * opaque JSON object of the family: `theme`, `designTokens`, `brief`, and the
   * `payload` and result of `mockup.extension` (message `object too large`).
   */
  themeJsonChars: 64 * 1024,
  /**
   * A provider text: 2,048 characters (code points). It bounds `detail` (of an
   * outcome or a result), `providerNote`, `htmlNote`, `reportDetail` and
   * `notes[].detail`.
   */
  detailChars: 2_048,
  /**
   * The longest time limit a provider can declare: 900,000 milliseconds
   * (15 minutes). A `max-duration-ms:` feature above it is lowered to it by
   * {@link mockupCapabilitiesOf}; it is also the maximum of `fallbackMinMs` in a
   * `mockup.openTurn` result.
   */
  maxDurationMs: 15 * 60 * 1000,
  /**
   * Mockups described when a turn is opened (`mockup.openTurn`): 2,000
   * elements of `mockups`.
   */
  turnMockups: 2_000,
  /**
   * Opaque prior state supplied by the host for this provider (`priorState`):
   * 1,048,576 characters (code points).
   */
  priorStateChars: 1024 * 1024,
  /**
   * Notices of a turn: 16,384 characters (code points), for `notices` of a
   * `ready` `mockup.openTurn` result and `text` of a `refused` one.
   */
  noticeChars: 16 * 1024,
} as const;

// ── Capabilities (manifest features) ──────────────────────────────────────────

/**
 * The devices a mockup can target: the closed list `DESKTOP`, `MOBILE`,
 * `TABLET`, `AGNOSTIC`. Used by the `devices:<list>` feature, by
 * `request.device` and by `files.device`.
 */
export const MOCKUP_DEVICES = ['DESKTOP', 'MOBILE', 'TABLET', 'AGNOSTIC'] as const;
/** One value of {@link MOCKUP_DEVICES}. */
export type MockupDevice = (typeof MOCKUP_DEVICES)[number];

/**
 * What the host reads from a mockup provider: the capabilities that
 * {@link mockupCapabilitiesOf} derives from the features of the family's
 * declaration in the manifest.
 */
export interface MockupCapabilities {
  /**
   * The kinds of files the provider produces: `html` from the `output.html`
   * flag, `image` from `output.image`. At least one of them is `true`.
   */
  output: { html: boolean; image: boolean };
  /** The provider generates new screens (`mockup.generate`): the `generate` flag. */
  generate: boolean;
  /**
   * How the provider edits a screen (`mockup.edit`), in this order:
   * `remote`: edits the provider's screen (`edit.remote` flag); `image`: an
   * image is sent along with the prompt (`edit.image` flag, which requires
   * `output.image`).
   */
  edit: ReadonlyArray<'remote' | 'image'>;
  /**
   * How a new screen reuses the visual identity of a mockup, in this order:
   * `remote` (a screen at the provider), `html` (HTML code), `image` (an
   * image), from the `reference.remote`, `reference.html` and
   * `reference.image` flags.
   */
  reference: ReadonlyArray<'remote' | 'html' | 'image'>;
  /**
   * `remote`: design system stored at the provider (`design-system.remote`,
   * `mockup.applyDesignSystem`); `prompt`: the brief is sent as text, in the
   * prompt (`design-system.prompt`); `null` when neither flag is declared. The
   * two flags together are refused.
   */
  designSystem: 'remote' | 'prompt' | null;
  /** The provider has remote projects (`mockup.newRemoteProject`): the `remote-project` flag. */
  remoteProject: boolean;
  /** The provider can read a screen back (`mockup.recover`): the `recover` flag. */
  recover: boolean;
  /**
   * The devices the provider serves, from `devices:<list>` (duplicates
   * removed, first occurrence order kept); all four {@link MOCKUP_DEVICES} by
   * default.
   */
  devices: ReadonlyArray<MockupDevice>;
  /** From `pixel-ratio:<n>`: an integer from 1 to 4; 1 by default. */
  pixelRatio: number;
  /**
   * From `max-duration-ms:<n>`, in milliseconds: at least 1,000, lowered to
   * 900,000 (`MOCKUP_LIMITS.maxDurationMs`) when above it; 300,000 (5 minutes)
   * by default.
   */
  maxDurationMs: number;
  /**
   * Protocol 1.1 addition (optional for a connector), from the `turn` flag: the
   * provider opens a host turn itself (`mockup.openTurn`: account, remote
   * project, notices).
   */
  turn: boolean;
  /**
   * Protocol 1.1 addition (optional for a connector), from the `import-image`
   * flag: it imports an image as a screen on its side (`mockup.importImage`).
   */
  importImage: boolean;
  /**
   * Protocol 1.1 addition (optional for a connector), from the
   * `test-connection` flag: it tests its connection (`mockup.testConnection`).
   */
  testConnection: boolean;
  /**
   * Protocol 1.1 addition (optional for a connector): the provider-specific
   * operations it serves through `mockup.extension` (one `extension:<name>`
   * feature each; the host calls no other), in first occurrence order, without
   * duplicates, at most 32.
   */
  extensions: ReadonlyArray<string>;
}

/**
 * Grammar of the family's `features`:
 * - flags: `output.html`, `output.image`, `generate`, `edit.remote`,
 *   `edit.image`, `reference.remote`, `reference.html`, `reference.image`,
 *   `design-system.remote`, `design-system.prompt`, `remote-project`, `recover`;
 * - values: `devices:DESKTOP,MOBILE`, `pixel-ratio:2`, `max-duration-ms:720000`.
 * Protocol 1.1: flags `turn`, `import-image`, `test-connection`, and one
 * `extension:<name>` value per provider-specific operation (`MOCKUP_EXTENSION_NAME`).
 */
const FLAG_FEATURES = new Set([
  'output.html',
  'output.image',
  'generate',
  'edit.remote',
  'edit.image',
  'reference.remote',
  'reference.html',
  'reference.image',
  'design-system.remote',
  'design-system.prompt',
  'remote-project',
  'recover',
  'turn',
  'import-image',
  'test-connection',
]);

/**
 * The name of a provider-specific operation (`mockup.extension`): `acme.projects`…
 *
 * A lower-case prefix of 1 to 24 characters (`a`–`z`, then `a`–`z`, digits or
 * `-`), a dot, and a name of 1 to 30 characters (a letter, then letters, digits
 * or `-`): 55 characters at most. Since a manifest feature has at most 64
 * characters, an `extension:<name>` feature can only declare names of up to
 * 54 characters. Checks the `extension:<name>` features and the `name` of
 * {@link mockupExtensionParamsSchema}.
 */
export const MOCKUP_EXTENSION_NAME = /^[a-z][a-z0-9-]{0,23}\.[a-zA-Z][a-zA-Z0-9-]{0,29}$/;

/**
 * The verdict of {@link mockupCapabilitiesOf}: the capabilities read, or the
 * reason of the first refusal met.
 */
export type MockupCapabilitiesVerdict =
  { ok: true; capabilities: MockupCapabilities } | { ok: false; reason: string };

/**
 * Reads the declared capabilities; an inconsistent set is rejected with its reason.
 *
 * The host reads the features of the family's declaration back at load time;
 * an inconsistent set gets the family rejected, never guessed. A feature is
 * either a flag (no `:`) or a value (`<key>:<value>`, split at the first `:`):
 *
 * - flags: `output.html`, `output.image`, `generate`, `edit.remote`,
 *   `edit.image`, `reference.remote`, `reference.html`, `reference.image`,
 *   `design-system.remote`, `design-system.prompt`, `remote-project`,
 *   `recover`; protocol 1.1 adds `turn`, `import-image`, `test-connection`;
 * - values: `devices:<list>` (comma-separated {@link MOCKUP_DEVICES}, for
 *   example `devices:DESKTOP,MOBILE`; duplicates removed, first occurrence
 *   order kept), `pixel-ratio:<n>` (an integer from 1 to 4),
 *   `max-duration-ms:<n>` (an integer of at least 1,000, lowered to
 *   `MOCKUP_LIMITS.maxDurationMs`, 900,000, when above it); protocol 1.1 adds
 *   `extension:<name>`, one per provider-specific operation
 *   ({@link MOCKUP_EXTENSION_NAME}; duplicates ignored, at most 32 distinct
 *   names).
 *
 * Without a value feature, the defaults are the four devices, a pixel ratio of
 * 1 and a maximum duration of 300,000 milliseconds (5 minutes). The numbers are
 * parsed with JavaScript `Number()`, which also accepts forms such as `0x2`,
 * `2.0` or `1e6`; when a value feature is repeated, the last one wins.
 *
 * The features are read in order, then the set is checked as a whole; the
 * first refusal met is returned. Refusal reasons:
 *
 * - `unknown capability: <feature>`: a flag outside the list above, or a value
 *   whose key is not `devices`, `pixel-ratio`, `max-duration-ms` or `extension`;
 * - `unknown devices: <value>`: an item of `devices:` is not a
 *   {@link MOCKUP_DEVICES} value (an empty item included);
 * - `invalid pixel ratio: <value>`: not an integer from 1 to 4;
 * - `invalid maximum duration: <value>`: not an integer of at least 1,000;
 * - `invalid provider extension: <value>`: the name does not match
 *   {@link MOCKUP_EXTENSION_NAME};
 * - `more than 32 provider extensions`: a 33rd distinct extension name;
 * - `no output declared (output.html or output.image)`: neither output flag;
 * - `edit.image without output.image`;
 * - `design-system.remote and design-system.prompt together`;
 * - `neither generate nor recover` (a provider that only reads screens back is
 *   valid).
 *
 * No other combination is checked (for example `import-image` without `turn`).
 *
 * @param features - The `features` of the `design.mockup` capability
 *   declaration of a manifest.
 * @returns `{ ok: true, capabilities }` with the {@link MockupCapabilities}
 *   read, or `{ ok: false, reason }` with the first refusal met. It never throws.
 */
export function mockupCapabilitiesOf(features: readonly string[]): MockupCapabilitiesVerdict {
  const flags = new Set<string>();
  let devices: MockupDevice[] = ['DESKTOP', 'MOBILE', 'TABLET', 'AGNOSTIC'];
  let pixelRatio = 1;
  let maxDurationMs = 5 * 60 * 1000;
  const extensions: string[] = [];
  for (const feature of features) {
    const colon = feature.indexOf(':');
    if (colon < 0) {
      if (!FLAG_FEATURES.has(feature))
        return { ok: false, reason: `unknown capability: ${feature}` };
      flags.add(feature);
      continue;
    }
    const key = feature.slice(0, colon);
    const value = feature.slice(colon + 1);
    if (key === 'devices') {
      const listed = value.split(',');
      if (
        listed.length === 0 ||
        listed.some((d) => !(MOCKUP_DEVICES as readonly string[]).includes(d))
      ) {
        return { ok: false, reason: `unknown devices: ${value}` };
      }
      devices = [...new Set(listed as MockupDevice[])];
    } else if (key === 'pixel-ratio') {
      const ratio = Number(value);
      if (!Number.isInteger(ratio) || ratio < 1 || ratio > 4)
        return { ok: false, reason: `invalid pixel ratio: ${value}` };
      pixelRatio = ratio;
    } else if (key === 'max-duration-ms') {
      const ms = Number(value);
      if (!Number.isInteger(ms) || ms < 1_000)
        return { ok: false, reason: `invalid maximum duration: ${value}` };
      maxDurationMs = Math.min(ms, MOCKUP_LIMITS.maxDurationMs);
    } else if (key === 'extension') {
      // One operation per feature (a feature is 64 characters at most).
      if (!MOCKUP_EXTENSION_NAME.test(value))
        return { ok: false, reason: `invalid provider extension: ${value}` };
      if (!extensions.includes(value)) extensions.push(value);
      if (extensions.length > 32) return { ok: false, reason: 'more than 32 provider extensions' };
    } else {
      return { ok: false, reason: `unknown capability: ${feature}` };
    }
  }
  const output = { html: flags.has('output.html'), image: flags.has('output.image') };
  if (!output.html && !output.image)
    return { ok: false, reason: 'no output declared (output.html or output.image)' };
  const edit = (['remote', 'image'] as const).filter((mode) => flags.has(`edit.${mode}`));
  if (edit.includes('image') && !output.image)
    return { ok: false, reason: 'edit.image without output.image' };
  const reference = (['remote', 'html', 'image'] as const).filter((mode) =>
    flags.has(`reference.${mode}`),
  );
  const remoteSystem = flags.has('design-system.remote');
  const promptSystem = flags.has('design-system.prompt');
  if (remoteSystem && promptSystem)
    return { ok: false, reason: 'design-system.remote and design-system.prompt together' };
  const generate = flags.has('generate');
  if (!generate && !flags.has('recover'))
    return { ok: false, reason: 'neither generate nor recover' };
  return {
    ok: true,
    capabilities: {
      output,
      generate,
      edit,
      reference,
      designSystem: remoteSystem ? 'remote' : promptSystem ? 'prompt' : null,
      remoteProject: flags.has('remote-project'),
      recover: flags.has('recover'),
      devices,
      pixelRatio,
      maxDurationMs,
      turn: flags.has('turn'),
      importImage: flags.has('import-image'),
      testConnection: flags.has('test-connection'),
      extensions,
    },
  };
}

// ── Messages ──────────────────────────────────────────────────────────────────

const connectionId = z.string().min(1).max(256);
/**
 * The host's project as seen by the connector: an opaque, stable key derived
 * by the host (never the project's path), used to store per-project state
 * (linked remote project…) in the connector's data folder.
 */
const projectKey = z.string().regex(/^[0-9a-f]{16,64}$/);

/**
 * An opaque reference to a screen at the provider; the host stores it and returns it unchanged.
 *
 * An object whose keys have at most 64 characters and whose values are a
 * string of at most 4,096 characters, a number, a boolean or `null` (no nested
 * object or array). Its JSON serialization has at most 16,384 serialized
 * characters (`MOCKUP_LIMITS.remoteJsonChars`; message `reference too large`).
 */
export const remoteRefSchema = z
  .record(z.string().max(64), z.union([z.string().max(4_096), z.number(), z.boolean(), z.null()]))
  .refine(
    (value) => JSON.stringify(value).length <= MOCKUP_LIMITS.remoteJsonChars,
    'reference too large',
  );
/** Inferred type of {@link remoteRefSchema}. */
export type RemoteRef = z.infer<typeof remoteRefSchema>;

const jsonRecord = z
  .record(z.string().max(128), z.unknown())
  .refine(
    (value) => JSON.stringify(value).length <= MOCKUP_LIMITS.themeJsonChars,
    'object too large',
  );

const imageMediaType = z.enum(['image/png', 'image/jpeg']);

/**
 * Image bytes: a `Uint8Array` (a Node.js `Buffer` is one), never a string,
 * capped at 25 MiB. `z.custom` rather than `z.instanceof`, whose type
 * (`Uint8Array<ArrayBuffer>`) would reject a `Buffer` at compile time.
 * Shared with image generation in `ai.chat` (`imageGeneration.ts`).
 *
 * The value must be a `Uint8Array` instance whose `byteLength` is at most
 * 26,214,400 bytes (`MOCKUP_LIMITS.imageBytes`); other typed arrays and
 * strings, base64 included, are refused with the message
 * `image expected as bytes (Uint8Array), 25 MiB at most`. The schema checks
 * nothing else: the host is expected to validate the image itself before any
 * use, and the package does not do it. How bytes
 * travel on the wire is not specified by the package.
 */
export const imageBytesSchema = z.custom<Uint8Array>(
  (value) => value instanceof Uint8Array && value.byteLength <= MOCKUP_LIMITS.imageBytes,
  { message: 'image expected as bytes (Uint8Array), 25 MiB at most' },
);

/**
 * The files of a screen, RAW: the host is expected to validate them before any use.
 *
 * The validation expected of a host: for an image, the header, 25 MiB,
 * 40 megapixels, decoding, PNG, a thumbnail; for HTML, 5 MiB and that it
 * renders. Only the size bounds are in the schema: the package performs none
 * of the other checks, and a connector cannot assume that a given host
 * performs them. The schema does not tie `kind` to the other fields
 * (`kind: 'html'` without `html` is valid): consistency is left to the host.
 */
export const mockupFilesSchema = z.object({
  /** `html`: HTML code is expected; `image`: an image only. */
  kind: z.enum(['html', 'image']),
  /**
   * The image of the screen: a `Uint8Array` of at most 26,214,400 bytes
   * ({@link imageBytesSchema}).
   */
  image: imageBytesSchema.optional(),
  /** The media type of `image`: `image/png` or `image/jpeg`. */
  imageMediaType: imageMediaType.optional(),
  /** The HTML code of the screen: at most 5,242,880 characters (`MOCKUP_LIMITS.htmlChars`). */
  html: z.string().max(MOCKUP_LIMITS.htmlChars).optional(),
  /**
   * Width in IMAGE pixels (the design width is derived through `pixelRatio`):
   * an integer from 1 to 100,000.
   */
  width: z.number().int().positive().max(100_000).optional(),
  /** Height in IMAGE pixels, like `width`: an integer from 1 to 100,000. */
  height: z.number().int().positive().max(100_000).optional(),
  /** The ratio from image pixels to design pixels: an integer from 1 to 4. */
  pixelRatio: z.number().int().min(1).max(4).optional(),
  /** The device of the screen: one of {@link MOCKUP_DEVICES}. */
  device: z.enum(MOCKUP_DEVICES).optional(),
  /**
   * The rendered theme (colors, fonts…), as the provider describes it: an
   * opaque JSON object (keys of at most 128 characters, at most 65,536
   * serialized characters).
   */
  theme: jsonRecord.optional(),
  /** The screen at the provider, for a later edit or recovery. */
  remote: remoteRefSchema.optional(),
  /**
   * A short label from the provider (e.g. the model that produced the screen):
   * at most 128 characters.
   */
  generatedBy: z.string().max(128).optional(),
  /**
   * Protocol 1.1: the kind of screen at the provider (`IMAGE`: an image only,
   * such as a badge or logo), at most 64 characters.
   */
  screenType: z.string().max(64).optional(),
  /**
   * Protocol 1.1: the screen's design tokens, as the provider describes them:
   * an opaque JSON object (keys of at most 128 characters, at most 65,536
   * serialized characters).
   */
  designTokens: jsonRecord.optional(),
});
/** Inferred type of {@link mockupFilesSchema}. */
export type MockupFiles = z.infer<typeof mockupFilesSchema>;

/**
 * Failure kinds:
 * - `timeout`, `network`: the request went out, the response was lost;
 * - `unreachable`: the request never went out;
 * - `unavailable`: the service cannot serve it (overload, 5xx);
 * - `rejected`: the request itself is refused;
 * - `auth`: credentials missing or refused; `quota`: quota exhausted.
 *
 * What distinguishes `timeout` from `network` is not specified beyond this
 * shared description.
 */
export const MOCKUP_FAILURE_KINDS = [
  'timeout',
  'network',
  'unreachable',
  'unavailable',
  'rejected',
  'auth',
  'quota',
] as const;
/** One value of {@link MOCKUP_FAILURE_KINDS}. */
export type MockupFailureKind = (typeof MOCKUP_FAILURE_KINDS)[number];

const detail = z.string().max(MOCKUP_LIMITS.detailChars).optional();

/**
 * The outcome of a generation or an edit. `unavailable` and `lost` stop the
 * batch with no retry (the provider cannot serve it, or a screen may have
 * been started and then lost); `failed` does not stop it, and `refusal` tells
 * the host whether the target is gone or was refused (a fallback is possible),
 * `uncertain` that a screen may have been created despite the failure (no
 * fallback: it would create a duplicate); `empty`: a response with no usable
 * screen.
 *
 * The result of `mockup.generate` and `mockup.edit`, a union discriminated by
 * `status`. `detail` and `providerNote` are provider texts, at most 2,048
 * characters, in the request's `language`. There is no `cancelled` status on
 * the wire: cancellation is a host-side state. The batch and the fallback are
 * host concepts the package does not define.
 */
export const mockupOutcomeSchema = z.discriminatedUnion('status', [
  z.object({
    /** The screen's files were delivered. */
    status: z.literal('delivered'),
    /** The files of the screen, raw: the host is expected to validate them before any use. */
    files: mockupFilesSchema,
    /** The screen was read back after an interruption. */
    recovered: z.boolean().optional(),
    /** A provider text, at most 2,048 characters, in the request's `language`. */
    providerNote: detail,
  }),
  /** `empty`: a response with no usable screen; `detail` is a provider text. */
  z.object({ status: z.literal('empty'), detail }),
  /**
   * `unavailable`: the provider cannot serve it; `lost`: a screen may have been
   * started and then lost. Both stop the batch, with no retry; `kind` is the
   * kind of failure and `detail` a provider text.
   */
  z.object({ status: z.enum(['unavailable', 'lost']), kind: z.enum(MOCKUP_FAILURE_KINDS), detail }),
  z.object({
    /** The request failed; the batch goes on. */
    status: z.literal('failed'),
    /** The kind of failure. */
    kind: z.enum(MOCKUP_FAILURE_KINDS),
    /** A provider text, at most 2,048 characters, in the request's `language`. */
    detail,
    /**
     * The target is gone (`target_gone`) or was refused (`target_refused`): a
     * fallback is then possible.
     */
    refusal: z.enum(['target_gone', 'target_refused']).optional(),
    /**
     * A screen may have been created despite the failure: no fallback, since it
     * would create a duplicate.
     */
    uncertain: z.boolean().optional(),
  }),
]);
/** Inferred type of {@link mockupOutcomeSchema}. */
export type MockupOutcome = z.infer<typeof mockupOutcomeSchema>;

/** What the host asks for: the composed prompt, the device, the visual identity. */
export const mockupRequestSchema = z.object({
  /** The prompt composed by the host: 1 to 65,536 characters (`MOCKUP_LIMITS.promptChars`). */
  prompt: z.string().min(1).max(MOCKUP_LIMITS.promptChars),
  /** The target device: one of {@link MOCKUP_DEVICES}. */
  device: z.enum(MOCKUP_DEVICES).optional(),
  /**
   * Language of the provider's texts (`providerNote`, `detail`). A closed list,
   * frozen in protocol 1.1: adding a value would break an older peer.
   */
  language: z.enum(['fr', 'en']),
  /**
   * The design system: its reference at the provider (`remote`), or nothing
   * (already in the prompt). At most 1,024 characters.
   */
  designSystemRef: z.string().max(1_024).optional(),
  /** Title of the screen, used to name it at the provider: at most 256 characters. */
  title: z.string().max(256).optional(),
  /**
   * A mockup whose visual identity to reuse, according to the provider's
   * `reference`: `{ remote }` (a {@link RemoteRef}), `{ html }` (at most
   * 5,242,880 characters) or `{ image, mediaType }` (image bytes, `image/png`
   * or `image/jpeg`). The variants are tried in this order and unknown keys are
   * dropped, so an object with both `remote` and `html` is read as the remote
   * variant.
   */
  reference: z
    .union([
      z.object({ remote: remoteRefSchema }),
      z.object({ html: z.string().max(MOCKUP_LIMITS.htmlChars) }),
      z.object({ image: imageBytesSchema, mediaType: imageMediaType }),
    ])
    .optional(),
});
/** Inferred type of {@link mockupRequestSchema}. */
export type MockupRequest = z.infer<typeof mockupRequestSchema>;

/**
 * Protocol 1.1: the call's deadline (the host's `Date.now()`, same machine),
 * shared by an edit and its fallback; the provider honors it, and the host
 * cuts off at its own deadline in any case.
 */
const deadlineAt = z.number().int().positive().optional();

/**
 * The params of `mockup.generate` (related feature: `generate`): generates a
 * new screen. The result is a {@link MockupOutcome} ({@link mockupOutcomeSchema}).
 */
export const mockupGenerateParamsSchema = z.object({
  /** The connection to use: 1 to 256 characters. */
  connectionId,
  /**
   * The host's project as seen by the connector: an opaque, stable key derived
   * by the host (never the project's path), 16 to 64 lower-case hexadecimal
   * digits, used to store per-project state in the connector's data folder.
   */
  projectKey,
  /** What the host asks for. */
  request: mockupRequestSchema,
  /**
   * Protocol 1.1: the call's deadline, a positive integer read from the host's
   * `Date.now()` (milliseconds since the Unix epoch, same machine). The
   * provider honors it, and the host cuts off at its own deadline in any case.
   */
  deadlineAt,
});
/** Inferred type of {@link mockupGenerateParamsSchema}. */
export type MockupGenerateParams = z.infer<typeof mockupGenerateParamsSchema>;

/**
 * The params of `mockup.edit` (related features: `edit.remote`, `edit.image`):
 * edits an existing screen. The fields of `mockup.generate`, plus `target`. The
 * result is a {@link MockupOutcome}; a `failed` outcome with `refusal` tells the
 * host whether the target is gone or was refused.
 */
export const mockupEditParamsSchema = z.object({
  /** The connection to use: 1 to 256 characters. */
  connectionId,
  /**
   * The host's project as seen by the connector: an opaque, stable key derived
   * by the host (never the project's path), 16 to 64 lower-case hexadecimal
   * digits.
   */
  projectKey,
  /** What the host asks for. */
  request: mockupRequestSchema,
  /**
   * The screen to edit: `{ remote }` edits the provider's screen
   * (`edit.remote`); `{ image, mediaType }` sends an image (`image/png` or
   * `image/jpeg`) along with the prompt (`edit.image`).
   */
  target: z.union([
    z.object({ remote: remoteRefSchema }),
    z.object({ image: imageBytesSchema, mediaType: imageMediaType }),
  ]),
  /**
   * Protocol 1.1: the call's deadline (the host's `Date.now()`, same machine),
   * shared by an edit and its fallback; the provider honors it, and the host
   * cuts off at its own deadline in any case.
   */
  deadlineAt,
});
/** Inferred type of {@link mockupEditParamsSchema}. */
export type MockupEditParams = z.infer<typeof mockupEditParamsSchema>;

/**
 * The params of `mockup.applyDesignSystem` (related feature:
 * `design-system.remote`), which stores a design system at the provider:
 * `brief` is the validated visual brief, an opaque JSON object defined by the
 * host. The result is a {@link MockupRefResult}, whose `ref` a request's
 * `designSystemRef` then carries.
 */
export const mockupApplyDesignSystemParamsSchema = z.object({
  /** The connection to use: 1 to 256 characters. */
  connectionId,
  /** The host's project as seen by the connector (16 to 64 lower-case hexadecimal digits). */
  projectKey,
  /**
   * The validated visual brief: an opaque JSON object defined by the host
   * (keys of at most 128 characters, at most 65,536 serialized characters).
   */
  brief: jsonRecord,
});
/** Inferred type of {@link mockupApplyDesignSystemParamsSchema}. */
export type MockupApplyDesignSystemParams = z.infer<typeof mockupApplyDesignSystemParamsSchema>;
/**
 * The result of `mockup.applyDesignSystem` and `mockup.newRemoteProject`: a
 * reference at the provider, or `null` with a reason.
 */
export const mockupRefResultSchema = z.object({
  /** The reference at the provider (at most 1,024 characters), or `null`. */
  ref: z.string().max(1_024).nullable(),
  /**
   * Short reason code for a `ref: null` (`no_project`, `unavailable`…),
   * translated by the host. At most 64 characters; the list of codes is open.
   */
  reason: z.string().max(64).optional(),
  /** A provider text, at most 2,048 characters. */
  detail,
});
/** Inferred type of {@link mockupRefResultSchema}. */
export type MockupRefResult = z.infer<typeof mockupRefResultSchema>;

/**
 * The params of `mockup.newRemoteProject` (related feature: `remote-project`):
 * creates a new remote project at the provider for the host's project. The
 * result is a {@link MockupRefResult}.
 */
export const mockupNewRemoteProjectParamsSchema = z.object({
  /** The connection to use: 1 to 256 characters. */
  connectionId,
  /** The host's project as seen by the connector (16 to 64 lower-case hexadecimal digits). */
  projectKey,
  /** A title for the new remote project: at most 256 characters. */
  title: z.string().max(256).optional(),
});
/** Inferred type of {@link mockupNewRemoteProjectParamsSchema}. */
export type MockupNewRemoteProjectParams = z.infer<typeof mockupNewRemoteProjectParamsSchema>;

/**
 * The params of `mockup.recover` (related feature: `recover`): reads a screen
 * back from the provider, from its remote reference. The result is a
 * {@link MockupRecoverResult}.
 */
export const mockupRecoverParamsSchema = z.object({
  /** The connection to use: 1 to 256 characters. */
  connectionId,
  /** The host's project as seen by the connector (16 to 64 lower-case hexadecimal digits). */
  projectKey,
  /** The screen to read back. */
  remote: remoteRefSchema,
});
/** Inferred type of {@link mockupRecoverParamsSchema}. */
export type MockupRecoverParams = z.infer<typeof mockupRecoverParamsSchema>;
/**
 * The result of `mockup.recover`, a union discriminated by `status`:
 * `delivered` with the screen's files, or `failed`.
 */
export const mockupRecoverResultSchema = z.discriminatedUnion('status', [
  z.object({
    /** The screen was read back. */
    status: z.literal('delivered'),
    /** The files of the screen, raw: the host is expected to validate them before any use. */
    files: mockupFilesSchema,
    /**
     * Protocol 1.1: why the image is missing (provider text, in the requested
     * language), at most 2,048 characters. The params of `mockup.recover` carry
     * no `language`.
     */
    providerNote: detail,
    /** Protocol 1.1: why the code is missing; at most 2,048 characters. */
    htmlNote: detail,
  }),
  z.object({
    /** The screen could not be read back. */
    status: z.literal('failed'),
    /** The kind of failure. */
    kind: z.enum(MOCKUP_FAILURE_KINDS),
    /** A provider text, at most 2,048 characters. */
    detail,
    /** The target is gone (`target_gone`) or was refused (`target_refused`). */
    refusal: z.enum(['target_gone', 'target_refused']).optional(),
    /**
     * Protocol 1.1: short reason code from the provider (`no_key`,
     * `other_account`…), translated by the host. At most 64 characters.
     */
    reason: z.string().max(64).optional(),
  }),
]);
/** Inferred type of {@link mockupRecoverResultSchema}. */
export type MockupRecoverResult = z.infer<typeof mockupRecoverResultSchema>;

// ── Protocol 1.1 additions ────────────────────────────────────────────────────

/**
 * `mockup.openTurn` (`turn` flag): the provider opens a host turn.
 * The host passes what it knows about the project WITHOUT its path: the
 * folder's display name (title of a remote project to create), the remote
 * references of the mockups already written (clues to a lost remote project,
 * mockups made unreachable by a change), and, once, an opaque prior state
 * supplied by the host for this provider (`priorState`, raw text, to adopt if
 * the provider has nothing for this project). `language` is the same closed
 * list as in `mockupRequestSchema`. `announce`: false when the turn is opened
 * outside the host's design flow (no notice is marked as shown).
 *
 * A turn is a unit of work of the host that may contain several mockup
 * requests; no method closes it. The result is a {@link MockupOpenTurnResult}.
 */
export const mockupOpenTurnParamsSchema = z.object({
  /** The connection to use: 1 to 256 characters. */
  connectionId,
  /** The host's project as seen by the connector (16 to 64 lower-case hexadecimal digits). */
  projectKey,
  /**
   * The language of the provider's texts: the same closed list as in
   * {@link mockupRequestSchema}, frozen in protocol 1.1.
   */
  language: z.enum(['fr', 'en']),
  /**
   * `false` when the turn is opened outside the host's design flow: no notice
   * is then marked as shown.
   */
  announce: z.boolean(),
  /**
   * The display name of the project's folder (the title of a remote project to
   * create), never its path: at most 256 characters.
   */
  projectTitle: z.string().max(256).optional(),
  /**
   * The remote references of the mockups already written for this project:
   * clues to a lost remote project, and to mockups made unreachable by a
   * change. At most 2,000 elements (`MOCKUP_LIMITS.turnMockups`).
   */
  mockups: z
    .array(
      z.object({
        /** The mockup's reference at the provider. */
        remote: remoteRefSchema,
        /** Generation date (ISO), empty if unknown; at most 64 characters. */
        createdAt: z.string().max(64).optional(),
        /** Mockup discarded by the user: not counted among those made unreachable. */
        rejected: z.boolean().optional(),
      }),
    )
    .max(MOCKUP_LIMITS.turnMockups),
  /**
   * An opaque prior state supplied once by the host for this provider, as raw
   * text, to adopt if the provider has nothing for this project. At most
   * 1,048,576 characters (`MOCKUP_LIMITS.priorStateChars`); its format is not
   * specified.
   */
  priorState: z.string().max(MOCKUP_LIMITS.priorStateChars).optional(),
});
/** Inferred type of {@link mockupOpenTurnParamsSchema}. */
export type MockupOpenTurnParams = z.infer<typeof mockupOpenTurnParamsSchema>;

const turnText = z.string().max(MOCKUP_LIMITS.noticeChars);

/**
 * The result of `mockup.openTurn`. The text fields (`notices`, `waitingText`,
 * `noRetryText`, `text`) and the `report` and `style` fields are host-rendered
 * hints: the host decides whether and how to show them.
 *
 * A union discriminated by `status`: `ready` with what the host needs for the
 * turn, or `refused`.
 */
export const mockupOpenTurnResultSchema = z.discriminatedUnion('status', [
  z.object({
    /** The turn is open. */
    status: z.literal('ready'),
    /**
     * Passed back to `mockup.importImage`: a single import per image and per
     * turn. At most 64 characters; its lifetime is not specified.
     */
    turnId: z.string().max(64).optional(),
    /**
     * Notices to show before the response (Markdown), in the requested
     * language; at most 16,384 characters (`MOCKUP_LIMITS.noticeChars`). A
     * host-rendered hint: the host decides whether and how to show it.
     */
    notices: turnText.optional(),
    /**
     * At most 20 notes, each a `screenName` (at most 256 characters) and an
     * optional `detail` (at most 2,048 characters). Their meaning is not
     * specified further.
     */
    notes: z
      .array(z.object({ screenName: z.string().max(256), detail }))
      .max(20)
      .optional(),
    /** The account in use, opaque; at most 128 characters. */
    account: z.string().max(128).optional(),
    /** The account has changed. */
    accountChanged: z.boolean().optional(),
    /**
     * What may serve as a reference: a screen whose `remote.project` is this project
     * (even without a prefix) and whose `remote.account` is one of these accounts (absent:
     * only if the account has not changed). Absent: any screen from this provider.
     *
     * `project` has at most 256 characters; `accounts` is required, at most 20
     * strings of at most 128 characters. The prefix and the case of absent
     * accounts are not specified further.
     */
    scope: z
      .object({
        project: z.string().max(256),
        accounts: z.array(z.string().max(128)).max(20),
      })
      .optional(),
    /** The design system stored at the provider for this project; at most 1,024 characters. */
    designSystemRef: z.string().max(1_024).optional(),
    /** Is the image import route open for this account? */
    importAvailable: z.boolean().optional(),
    /**
     * A refused edit only falls back if at least this much time remains: an
     * integer from 0 to 900,000 milliseconds (`MOCKUP_LIMITS.maxDurationMs`).
     */
    fallbackMinMs: z.number().int().nonnegative().max(MOCKUP_LIMITS.maxDurationMs).optional(),
    /**
     * The waiting message shown when a screen is started; at most 512
     * characters. A host-rendered hint.
     */
    waitingText: z.string().max(512).optional(),
    /**
     * What follows a lost screen ("no retry"); at most 1,024 characters. A
     * host-rendered hint.
     */
    noRetryText: z.string().max(1_024).optional(),
  }),
  z.object({
    /** The turn is refused. */
    status: z.literal('refused'),
    /** `not_configured`: credentials missing; `unreachable`: the provider does not respond; `no_remote_project`. */
    reason: z.enum(['not_configured', 'unreachable', 'no_remote_project']),
    /**
     * The text shown in place of each request, in the requested language; at
     * most 16,384 characters (`MOCKUP_LIMITS.noticeChars`). A host-rendered hint.
     */
    text: turnText,
    /**
     * The summary entry: its kind, and a short reason (otherwise the text above).
     * `report` is the kind (`skipped` or `failed`), a host-rendered hint.
     */
    report: z.enum(['skipped', 'failed']).optional(),
    /**
     * A short reason for the summary entry (otherwise `text`); at most 2,048
     * characters.
     */
    reportDetail: detail,
    /** A presentation hint (`warning` or `emphasis`), host-rendered. */
    style: z.enum(['warning', 'emphasis']).optional(),
    /** A presentation hint for the host; its meaning is not specified further. */
    announce: z.boolean().optional(),
  }),
]);
/** Inferred type of {@link mockupOpenTurnResultSchema}. */
export type MockupOpenTurnResult = z.infer<typeof mockupOpenTurnResultSchema>;

/**
 * `mockup.importImage` (`import-image` flag): an image (already prepared by the host) becomes a screen.
 *
 * The result is a {@link MockupImportImageResult}.
 */
export const mockupImportImageParamsSchema = z.object({
  /** The connection to use: 1 to 256 characters. */
  connectionId,
  /** The host's project as seen by the connector (16 to 64 lower-case hexadecimal digits). */
  projectKey,
  /**
   * The `turnId` of the `ready` turn: a single import per image and per turn.
   * At most 64 characters.
   */
  turnId: z.string().max(64).optional(),
  /** The image: a `Uint8Array` of at most 26,214,400 bytes ({@link imageBytesSchema}). */
  image: imageBytesSchema,
  /** The media type of `image`: `image/png` or `image/jpeg`. */
  mediaType: imageMediaType,
  /** The title of the screen: at most 256 characters, may be empty. */
  title: z.string().max(256),
});
/** Inferred type of {@link mockupImportImageParamsSchema}. */
export type MockupImportImageParams = z.infer<typeof mockupImportImageParamsSchema>;

/**
 * The result of `mockup.importImage`, a union discriminated by `status`:
 * `imported` or `cached` with the screen's reference, `route-unavailable`, or
 * `failed`. The difference between `imported` and `cached` is not specified
 * beyond "a single import per image and per turn".
 */
export const mockupImportImageResultSchema = z.discriminatedUnion('status', [
  /** `imported` or `cached`: the image is a screen at the provider, `remote` its reference. */
  z.object({ status: z.enum(['imported', 'cached']), remote: remoteRefSchema }),
  /** The image import route is not available. */
  z.object({ status: z.literal('route-unavailable') }),
  z.object({
    /** The import failed. */
    status: z.literal('failed'),
    /**
     * The failure: `kind`, a free string of at most 64 characters (not a
     * {@link MockupFailureKind}); `status`, an optional integer from 100 to 599;
     * `reason`, an optional text of at most 512 characters. Their values and
     * meaning are not specified further.
     */
    failure: z.object({
      kind: z.string().max(64),
      status: z.number().int().min(100).max(599).optional(),
      reason: z.string().max(512).optional(),
    }),
  }),
]);
/** Inferred type of {@link mockupImportImageResultSchema}. */
export type MockupImportImageResult = z.infer<typeof mockupImportImageResultSchema>;

/**
 * `mockup.testConnection` (`test-connection` flag): tests the connection,
 * without any paid call. Same states as `ai.testConnection` (`CONNECTION_STATES`).
 *
 * The states of a `mockup.testConnection` result: `ok`, `auth`, `unreachable`,
 * `incompatible`, the same values in the same order as
 * {@link CONNECTION_STATES}.
 */
export const MOCKUP_CONNECTION_STATES = ['ok', 'auth', 'unreachable', 'incompatible'] as const;
/**
 * The params of `mockup.testConnection` (`test-connection` flag): tests the
 * connection, without any paid call. Unlike `ai.testConnection`, there is no
 * `draft`, so a connection not saved yet cannot be tested this way;
 * `connectionId` (1 to 256 characters) is the connection to test. The result is
 * a {@link MockupTestConnectionResult}.
 */
export const mockupTestConnectionParamsSchema = z.object({ connectionId });
/** The result of `mockup.testConnection`. */
export const mockupTestConnectionResultSchema = z.object({
  /** The state of the connection: one of {@link MOCKUP_CONNECTION_STATES}. */
  state: z.enum(MOCKUP_CONNECTION_STATES),
  /** A provider text, at most 512 characters. */
  detail: z.string().max(512).optional(),
});
/** Inferred type of {@link mockupTestConnectionResultSchema}. */
export type MockupTestConnectionResult = z.infer<typeof mockupTestConnectionResultSchema>;

/**
 * `mockup.extension` (`extension:<name>` values): a provider-specific operation
 * (e.g. reading and changing the linked remote project). The host only calls the
 * declared names (`extension:<name>`), and validates the result against ITS OWN
 * schema for that operation before any use.
 *
 * The schema of each operation is private to the host and the connector that
 * agree on it; the protocol defines no registry of names. The result is a
 * {@link MockupExtensionResult}.
 */
export const mockupExtensionParamsSchema = z.object({
  /** The connection to use: 1 to 256 characters. */
  connectionId,
  /** The host's project as seen by the connector (16 to 64 lower-case hexadecimal digits). */
  projectKey,
  /** The name of the operation, matching {@link MOCKUP_EXTENSION_NAME}. */
  name: z.string().regex(MOCKUP_EXTENSION_NAME),
  /**
   * The operation's input: an opaque JSON object (keys of at most 128
   * characters, at most 65,536 serialized characters).
   */
  payload: jsonRecord,
});
/** Inferred type of {@link mockupExtensionParamsSchema}. */
export type MockupExtensionParams = z.infer<typeof mockupExtensionParamsSchema>;
/**
 * The result of `mockup.extension`: an opaque JSON object (keys of at most 128
 * characters, at most 65,536 serialized characters), which the host validates
 * against its own schema for the operation before any use.
 */
export const mockupExtensionResultSchema = jsonRecord;
/** Inferred type of {@link mockupExtensionResultSchema}. */
export type MockupExtensionResult = z.infer<typeof mockupExtensionResultSchema>;

/**
 * Maps each method of the `design.mockup` family to its params and result
 * schemas. Every method is a request from the host to the connector;
 * `REQUEST_SCHEMAS` includes this map.
 */
export const MOCKUP_REQUEST_SCHEMAS = {
  /** Generates a new screen (since 1.0). */
  'mockup.generate': { params: mockupGenerateParamsSchema, result: mockupOutcomeSchema },
  /** Edits an existing screen (since 1.0). */
  'mockup.edit': { params: mockupEditParamsSchema, result: mockupOutcomeSchema },
  /** Stores a design system at the provider (since 1.0). */
  'mockup.applyDesignSystem': {
    params: mockupApplyDesignSystemParamsSchema,
    result: mockupRefResultSchema,
  },
  /** Creates a remote project at the provider (since 1.0). */
  'mockup.newRemoteProject': {
    params: mockupNewRemoteProjectParamsSchema,
    result: mockupRefResultSchema,
  },
  /** Reads a screen back from the provider (since 1.0). */
  'mockup.recover': { params: mockupRecoverParamsSchema, result: mockupRecoverResultSchema },
  /** The provider opens a host turn (since 1.1). */
  'mockup.openTurn': { params: mockupOpenTurnParamsSchema, result: mockupOpenTurnResultSchema },
  /** An image becomes a screen at the provider (since 1.1). */
  'mockup.importImage': {
    params: mockupImportImageParamsSchema,
    result: mockupImportImageResultSchema,
  },
  /** Tests the connection without any paid call (since 1.1). */
  'mockup.testConnection': {
    params: mockupTestConnectionParamsSchema,
    result: mockupTestConnectionResultSchema,
  },
  /** Calls a provider-specific operation (since 1.1). */
  'mockup.extension': { params: mockupExtensionParamsSchema, result: mockupExtensionResultSchema },
} as const;

/**
 * The methods of the `design.mockup` family, in the order of
 * {@link MOCKUP_REQUEST_SCHEMAS}: all of them are requests from the host to the
 * connector ("core" names the host in the code), all listed in
 * `CORE_REQUESTS`.
 */
export const MOCKUP_CORE_REQUESTS = Object.keys(MOCKUP_REQUEST_SCHEMAS) as Array<
  keyof typeof MOCKUP_REQUEST_SCHEMAS
>;
