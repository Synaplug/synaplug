import { describe, expect, it } from 'vitest';
import {
  acceptThirdPartyUrl,
  acceptUrl,
  feedSignatureUrl,
  isForbiddenThirdPartyHost,
  isPrivateOrSpecialAddress,
  judgeKeyContinuity,
  planThirdPartyUpdate,
  readUpdateDeclaration,
  type CatalogVersion,
  type PluginCatalog,
} from '../src/feed/index.js';
import { TEST_HOST, TEST_HOST_ID } from './support/testHost.js';

const PRODUCT = TEST_HOST;
const DAY = 24 * 60 * 60_000;
const NOW = Date.UTC(2026, 10, 18, 12, 0, 0);
const KEY_A = 'ZtYoCKXTUDawYYjoIkram/Bzw9LpjGkp8FQOubMLX2w=';
const KEY_B = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=';
const FEED = 'https://example.org/acme.llm/feed.json';
const OPTIONS = { allowLoopback: false };

const declared = (updates: unknown, id = 'acme.llm') => ({ id, version: '1.0.0', updates });

function version(v: string, extra: Partial<CatalogVersion> = {}): CatalogVersion {
  return {
    version: v,
    products: { [TEST_HOST_ID]: { api: '^1.0.0' } },
    families: [{ family: 'ai.chat', version: 1 }],
    size: 10,
    sha256: 'b'.repeat(64),
    url: `https://example.org/acme.llm/acme.llm-${v}.synaplug`,
    withdrawn: false,
    ...extra,
  };
}

function feed(plugins: PluginCatalog['plugins'], serial = 3): PluginCatalog {
  return {
    format: 1,
    serial,
    publishedAt: new Date(NOW - DAY).toISOString(),
    expiresAt: new Date(NOW + 30 * DAY).toISOString(),
    plugins,
  };
}

const plugin = (id: string, versions: CatalogVersion[]) => ({
  id,
  name: { en: 'LLM' },
  publisher: { id: id.split('.')[0], name: 'Acme' },
  versions,
});

describe('readUpdateDeclaration: the manifest `updates` field', () => {
  it('absent: no network updates', () => {
    expect(readUpdateDeclaration({ id: 'acme.llm' }, OPTIONS)).toEqual({ kind: 'none' });
    expect(readUpdateDeclaration('not an object', OPTIONS)).toEqual({ kind: 'none' });
  });

  it('declared: https URL and 32-byte Ed25519 key', () => {
    expect(readUpdateDeclaration(declared({ url: FEED, publicKey: KEY_A }), OPTIONS)).toEqual({
      kind: 'declared',
      declaration: { url: FEED, publicKey: KEY_A },
    });
  });

  it('refused: shape, malformed key, http URL, or connector of the reserved publisher', () => {
    expect(
      readUpdateDeclaration(declared({ url: FEED, publicKey: KEY_A, extra: 1 }), OPTIONS),
    ).toEqual({ kind: 'invalid', reason: 'shape' });
    expect(readUpdateDeclaration(declared({ url: FEED, publicKey: 'AAAA' }), OPTIONS)).toEqual({
      kind: 'invalid',
      reason: 'shape',
    });
    // 33 bytes.
    expect(
      readUpdateDeclaration(declared({ url: FEED, publicKey: `${'A'.repeat(43)}B` }), OPTIONS),
    ).toEqual({ kind: 'invalid', reason: 'shape' });
    expect(
      readUpdateDeclaration(
        declared({ url: 'http://example.org/feed.json', publicKey: KEY_A }),
        OPTIONS,
      ),
    ).toEqual({ kind: 'invalid', reason: 'url' });
    expect(
      readUpdateDeclaration(declared({ url: FEED, publicKey: KEY_A }, 'synaplug.fake'), OPTIONS),
    ).toEqual({
      kind: 'invalid',
      reason: 'official_publisher',
    });
  });

  it('the feed signature sits next to the feed', () => {
    expect(feedSignatureUrl(FEED)).toBe(`${FEED}.sig`);
  });
});

describe('judgeKeyContinuity: the key pinned at first installation', () => {
  const pinned = { url: FEED, publicKey: KEY_A };

  it('same key: accepted, even if the URL changes', () => {
    const moved = 'https://elsewhere.example/acme/feed.json';
    expect(judgeKeyContinuity(pinned, declared({ url: moved, publicKey: KEY_A }), OPTIONS)).toEqual(
      {
        ok: true,
        next: { url: moved, publicKey: KEY_A },
      },
    );
  });

  it('different key: refused (only a reinstallation changes it)', () => {
    expect(judgeKeyContinuity(pinned, declared({ url: FEED, publicKey: KEY_B }), OPTIONS)).toEqual({
      ok: false,
      reason: 'key_changed',
    });
  });

  it('no declaration any more: accepted, further updates stop; unreadable declaration: refused', () => {
    expect(judgeKeyContinuity(pinned, { id: 'acme.llm' }, OPTIONS)).toEqual({
      ok: true,
      next: null,
    });
    expect(judgeKeyContinuity(pinned, declared({ url: FEED }), OPTIONS)).toEqual({
      ok: false,
      reason: 'declaration_invalid',
    });
  });
});

describe('planThirdPartyUpdate: a third-party feed', () => {
  const installed = { pluginId: 'acme.llm', version: '1.0.0', previousVersion: null };
  const input = (f: PluginCatalog, lastSerialSeen = 0) => ({
    feed: f,
    installed,
    product: PRODUCT,
    now: NOW,
    lastSerialSeen,
    allowLoopback: false,
  });

  it('only reads a feed that lists THIS connector alone', () => {
    expect(planThirdPartyUpdate(input(feed([plugin('acme.other', [version('2.0.0')])])))).toEqual({
      kind: 'refused',
      reason: 'feed_scope',
    });
    expect(
      planThirdPartyUpdate(
        input(
          feed([
            plugin('acme.llm', [version('1.0.1')]),
            plugin('synaplug.fake', [version('9.0.0')]),
          ]),
        ),
      ),
    ).toEqual({ kind: 'refused', reason: 'feed_scope' });
  });

  it('follows the catalog rules: higher version, serial never going backwards', () => {
    expect(
      planThirdPartyUpdate(input(feed([plugin('acme.llm', [version('1.0.0'), version('1.0.1')])]))),
    ).toMatchObject({
      kind: 'ok',
      actions: [{ kind: 'update', to: { version: '1.0.1' } }],
    });
    expect(
      planThirdPartyUpdate(input(feed([plugin('acme.llm', [version('1.0.1')])], 2), 3)),
    ).toEqual({ kind: 'refused', reason: 'serial_rollback' });
  });
});

describe('third-party URLs: never the local network nor a special address (without DNS)', () => {
  it('isPrivateOrSpecialAddress: private, special and mapped IPv4 and IPv6', () => {
    for (const address of [
      '127.0.0.1',
      '127.8.9.10',
      '0.0.0.0',
      '10.1.2.3',
      '172.16.0.1',
      '172.31.255.255',
      '192.168.1.1',
      '169.254.169.254',
      '100.64.0.1',
      '224.0.0.1',
      '255.255.255.255',
      '::',
      '::1',
      '[::1]',
      'fc00::1',
      'fd12:3456::1',
      'fe80::1',
      'fe80::1%en0',
      'ff02::1',
      '::ffff:127.0.0.1',
      '::ffff:192.168.0.10',
      '::ffff:7f00:1',
      '::ffff:a00:1',
      '::10.0.0.1',
      '64:ff9b::10.0.0.1',
      '2001:db8::1',
      '1::2::3',
    ]) {
      expect(isPrivateOrSpecialAddress(address), address).toBe(true);
    }
    for (const address of [
      '93.184.216.34',
      '172.32.0.1',
      '192.169.0.1',
      '8.8.8.8',
      '2606:4700::1111',
      '::ffff:8.8.8.8',
      'example.org',
    ]) {
      expect(isPrivateOrSpecialAddress(address), address).toBe(false);
    }
  });

  it('isForbiddenThirdPartyHost: localhost, *.localhost, special IP, ambiguous numeric form', () => {
    for (const host of [
      'localhost',
      'LOCALHOST',
      'api.localhost',
      'a.b.localhost.',
      '10.0.0.1',
      '192.168.1.20',
      '0177.0.0.1',
      '10.1',
      '0x7f.1',
      '127.1',
      '[::1]',
    ]) {
      expect(isForbiddenThirdPartyHost(host), host).toBe(true);
    }
    for (const host of [
      'example.org',
      'cdn.acme.io',
      '93.184.216.34',
      'localhost.example.org',
      'v2.api.acme.com',
    ]) {
      expect(isForbiddenThirdPartyHost(host), host).toBe(false);
    }
  });

  it('acceptThirdPartyUrl: https to a public host; http and local network refused; loopback in test setups only', () => {
    expect(acceptThirdPartyUrl(FEED, OPTIONS)).toBe(true);
    for (const url of [
      'http://example.org/feed.json',
      'https://10.0.0.1/feed.json',
      'https://169.254.169.254/latest/meta-data',
      'https://intranet.localhost/feed.json',
      'https://0177.0.0.1/feed.json',
      'http://127.0.0.1:4100/feed.json',
    ]) {
      expect(acceptThirdPartyUrl(url, OPTIONS), url).toBe(false);
    }
    expect(acceptThirdPartyUrl('http://127.0.0.1:4100/feed.json', { allowLoopback: true })).toBe(
      true,
    );
    // The official catalog keeps its own rule.
    expect(acceptUrl('https://10.0.0.1/catalog.json', OPTIONS)).toBe(true);
  });

  it('a declaration pointing to the local network is refused; a feed version at such an address is never offered', () => {
    expect(
      readUpdateDeclaration(
        declared({ url: 'https://192.168.1.5/feed.json', publicKey: KEY_A }),
        OPTIONS,
      ),
    ).toEqual({ kind: 'invalid', reason: 'url' });
    const installed = { pluginId: 'acme.llm', version: '1.0.0', previousVersion: null };
    const plan = planThirdPartyUpdate({
      feed: feed([
        plugin('acme.llm', [
          version('1.0.1'),
          version('1.0.2', { url: 'https://10.0.0.7/acme.llm-1.0.2.synaplug' }),
        ]),
      ]),
      installed,
      product: PRODUCT,
      now: NOW,
      lastSerialSeen: 0,
      allowLoopback: false,
    });
    expect(plan).toMatchObject({
      kind: 'ok',
      actions: [{ kind: 'update', to: { version: '1.0.1' } }],
    });
  });
});
