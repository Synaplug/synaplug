/**
 * Updates of a THIRD-PARTY connector through a feed signed with the
 * connector's own key.
 *
 * Third-party URLs (feed, signature, packages): https to a public host name
 * only (`acceptThirdPartyUrl`); in addition, the host's network layer refuses
 * a host name any of whose resolved addresses is private or special.
 *
 * A third-party manifest declares (optional `updates` field of `synaplug/1`,
 * `updateDeclarationSchema` in `manifest.ts`):
 *
 *     "updates": { "url": "https://example.org/acme.llm/feed.json", "publicKey": "<base64 of 32 bytes>" }
 *
 * - `url`: a feed in the `catalog.json` format (same schema, same expiry and
 *   `serial` rules) that lists ONLY this connector, with its detached
 *   Ed25519 signature over the exact bytes of the feed at `<url>.sig`,
 *   verified with the `publicKey` key;
 * - the key is pinned at first installation: it is the key of the installed
 *   manifest. A package that declares a different key is refused (only a
 *   reinstallation changes it); a package that no longer declares one stops
 *   further updates, nothing more;
 * - a connector of the reserved publisher `synaplug` declares nothing:
 *   official connectors follow the catalog (`catalog.ts`).
 *
 * This module reads the field from a raw manifest (`unknown`) or one that
 * has already been read. Pure: depends only on `zod` and its sibling files.
 */

import { z } from 'zod';
import {
  acceptThirdPartyUrl,
  planUpdates,
  type CatalogProduct,
  type InstalledForUpdate,
  type PluginCatalog,
  type UpdatePlan,
} from './catalog.js';
import { OFFICIAL_PUBLISHER, publisherOf, updateDeclarationSchema } from '../manifest.js';

/**
 * Inferred type of `updateDeclarationSchema`: the optional `updates` field of
 * a `synaplug/1` manifest.
 *
 * - `url` (1 to 1,024 characters): a feed in the `catalog.json` format (same
 *   schema, same expiry and `serial` rules) that lists ONLY this connector.
 *   Its detached Ed25519 signature over the exact bytes of the feed is at
 *   `<url>.sig` ({@link feedSignatureUrl}). The address is admitted separately
 *   by {@link acceptThirdPartyUrl}.
 * - `publicKey`: the raw 32-byte Ed25519 public key that verifies that
 *   signature, in standard base64 with padding (44 characters, matching
 *   `^[A-Za-z0-9+/]{42}[AEIMQUYcgkosw048]=$`, the canonical encoding only).
 *   It is pinned at first installation ({@link judgeKeyContinuity}).
 */
export type UpdateDeclaration = z.infer<typeof updateDeclarationSchema>;

/**
 * The result of {@link readUpdateDeclaration}: `none` (no `updates` field, no
 * network updates), `declared` with the declaration, or `invalid` with the
 * reason: `shape` (does not match `updateDeclarationSchema`), `url` (refused
 * by {@link acceptThirdPartyUrl}) or `official_publisher` (the connector
 * belongs to the reserved publisher). What a host does with an `invalid`
 * reading is not specified.
 */
export type DeclarationReading =
  | { kind: 'none' }
  | { kind: 'declared'; declaration: UpdateDeclaration }
  | { kind: 'invalid'; reason: 'shape' | 'url' | 'official_publisher' };

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * The `updates` field of a (raw) manifest. The URL must be an absolute https
 * URL (http on the loopback interface only in test setups).
 *
 * Reads the field from a raw manifest (`unknown`) or one that has already
 * been read; the rest of the manifest is not validated. The URL must also
 * pass {@link acceptThirdPartyUrl}: https to a public host name. A connector
 * of the reserved publisher `synaplug` (`OFFICIAL_PUBLISHER`) declares
 * nothing: official connectors follow the catalog.
 *
 * @param manifest - The manifest, raw or already read.
 * @param options - `allowLoopback`: whether an http URL on the loopback
 *   interface is accepted (test setups only).
 * @returns In this order: `{ kind: 'none' }` when the manifest is not a plain
 *   object or has no own `updates` property; `invalid` with reason
 *   `official_publisher` when `id` is a string containing a dot whose
 *   publisher (the part before the first dot) is `synaplug`, checked before
 *   the shape; `invalid` with reason `shape` when `updates` does not match
 *   `updateDeclarationSchema`; `invalid` with reason `url` when
 *   {@link acceptThirdPartyUrl} refuses the URL; `declared` otherwise.
 */
export function readUpdateDeclaration(
  manifest: unknown,
  options: { allowLoopback: boolean },
): DeclarationReading {
  if (!isPlainObject(manifest) || !Object.prototype.hasOwnProperty.call(manifest, 'updates'))
    return { kind: 'none' };
  const id = manifest.id;
  if (typeof id === 'string' && id.includes('.') && publisherOf(id) === OFFICIAL_PUBLISHER) {
    return { kind: 'invalid', reason: 'official_publisher' };
  }
  const parsed = updateDeclarationSchema.safeParse(manifest.updates);
  if (!parsed.success) return { kind: 'invalid', reason: 'shape' };
  if (!acceptThirdPartyUrl(parsed.data.url, options)) return { kind: 'invalid', reason: 'url' };
  return { kind: 'declared', declaration: parsed.data };
}

/**
 * The URL of a third-party feed's signature.
 *
 * The detached Ed25519 signature is computed over the exact bytes of the
 * feed and verified with the declared `publicKey`; verifying it is the
 * host's job. The encoding of the `.sig` file is not specified.
 *
 * @param feedUrl - The feed URL, as declared in `updates.url`.
 * @returns The feed URL followed by `.sig`.
 */
export function feedSignatureUrl(feedUrl: string): string {
  return `${feedUrl}.sig`;
}

/**
 * The result of {@link judgeKeyContinuity}: accepted, with the new
 * declaration (`null` when the new package declares none, so further updates
 * stop), or refused with `key_changed` or `declaration_invalid`.
 */
export type KeyContinuity =
  | { ok: true; next: UpdateDeclaration | null }
  | { ok: false; reason: 'key_changed' | 'declaration_invalid' };

/**
 * Does an update package keep the pinned key? Same key: yes (its URL may
 * change); no declaration any more: yes, and further updates stop; a
 * different key or an unreadable declaration: refused.
 *
 * The key is pinned at first installation: it is the key of the installed
 * manifest, and only a reinstallation changes it. Keys are compared as
 * strings; the canonical base64 pattern makes this the same as comparing the
 * 32 bytes. What counts as a reinstallation, and whether the host replaces
 * its stored URL with `next.url`, is not specified.
 *
 * @param pinned - The declaration of the installed manifest.
 * @param nextManifest - The manifest of the update package, raw or already
 *   read; its declaration is read with {@link readUpdateDeclaration}.
 * @param options - `allowLoopback`: whether an http URL on the loopback
 *   interface is accepted (test setups only).
 * @returns `{ ok: true, next: null }` when the new manifest declares nothing;
 *   `{ ok: false, reason: 'declaration_invalid' }` when its declaration is
 *   `invalid`, whatever the reason; `{ ok: false, reason: 'key_changed' }`
 *   when it declares a different `publicKey`; `{ ok: true, next }` when it
 *   declares the same key, even with another `url`.
 */
export function judgeKeyContinuity(
  pinned: UpdateDeclaration,
  nextManifest: unknown,
  options: { allowLoopback: boolean },
): KeyContinuity {
  const next = readUpdateDeclaration(nextManifest, options);
  if (next.kind === 'none') return { ok: true, next: null };
  if (next.kind === 'invalid') return { ok: false, reason: 'declaration_invalid' };
  if (next.declaration.publicKey !== pinned.publicKey) return { ok: false, reason: 'key_changed' };
  return { ok: true, next: next.declaration };
}

/**
 * Why {@link planThirdPartyUpdate} refuses a third-party feed before any
 * other rule: `feed_scope`, the feed does not list exactly one connector
 * whose id is the installed connector's.
 */
export type FeedScopeRefusal = 'feed_scope';

/**
 * The plan for a third-party feed: it must list only THIS connector (a
 * third-party key never updates another connector), then the catalog rules
 * apply (serial, expiry, higher non-withdrawn version, withdrawal).
 *
 * The scope check comes before the serial and expiry checks. Then every
 * version whose `url` fails {@link acceptThirdPartyUrl} is removed, unless it
 * is withdrawn: a version at a local or special address is never offered,
 * while a withdrawn version keeps its effect (going back to the previous
 * version or disabling). {@link planUpdates} then applies with the same
 * inputs. The feed's `name` and `publisher` are not compared with the
 * installed manifest, and the publisher is not checked here: the declaration
 * is expected to have been read first with {@link readUpdateDeclaration}.
 *
 * @param input - `feed`: the feed, already verified and read with
 *   {@link readCatalog}; `installed`: the installed connector; `product`: the
 *   host product; `now`: the current time, in milliseconds since the Unix
 *   epoch; `lastSerialSeen`: the last accepted `serial`; `allowLoopback`:
 *   whether loopback URLs are accepted (test setups only).
 * @returns `{ kind: 'refused', reason: 'feed_scope' }` when the feed does not
 *   list exactly one connector whose `id` equals `installed.pluginId`;
 *   otherwise the result of {@link planUpdates}, which may itself be refused
 *   (`serial_rollback`, `expired`).
 */
export function planThirdPartyUpdate(input: {
  feed: PluginCatalog;
  installed: InstalledForUpdate;
  product: CatalogProduct;
  now: number;
  lastSerialSeen: number;
  allowLoopback: boolean;
}): UpdatePlan | { kind: 'refused'; reason: FeedScopeRefusal } {
  const plugins = input.feed.plugins;
  const only = plugins[0];
  if (plugins.length !== 1 || only === undefined || only.id !== input.installed.pluginId) {
    return { kind: 'refused', reason: 'feed_scope' };
  }
  // A version whose URL targets the local network or a special address is never
  // offered; a withdrawn version keeps its effect (going back to the previous one).
  const feed: PluginCatalog = {
    ...input.feed,
    plugins: [
      {
        ...only,
        versions: only.versions.filter(
          (entry) => entry.withdrawn || acceptThirdPartyUrl(entry.url, input),
        ),
      },
    ],
  };
  return planUpdates({
    catalog: feed,
    product: input.product,
    installed: [input.installed],
    now: input.now,
    lastSerialSeen: input.lastSerialSeen,
    allowLoopback: input.allowLoopback,
  });
}
