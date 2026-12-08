import { describe, expect, it } from 'vitest';
import {
  consentCovers,
  consentScopeOf,
  declaredPathRefusal,
  envNameRefusal,
  needsConsent,
  permissionLevelOf,
  permissionsSchema,
} from '../src/index.js';

/** A connector's permissions: schema, computed level, consent. */

const base = { network: ['https://api.example.com'], oauth: false, storage: true };

describe('permissions: declarative schema', () => {
  it('earlier manifests remain valid (network, oauth, storage only)', () => {
    expect(permissionsSchema.safeParse(base).success).toBe(true);
  });

  it('files: absolute or under ~/, never relative, with `..`, the root or ~ alone', () => {
    expect(declaredPathRefusal('~/Documents/Notes')).toBeNull();
    expect(declaredPathRefusal('/opt/tools')).toBeNull();
    expect(declaredPathRefusal('C:\\Tools')).toBeNull();
    expect(declaredPathRefusal('Documents')).toBe('relative');
    expect(declaredPathRefusal('~/../etc')).toBe('parent_segment');
    expect(declaredPathRefusal('/')).toBe('root');
    expect(declaredPathRefusal('C:\\')).toBe('root');
    expect(declaredPathRefusal('~')).toBe('home_root');
    expect(declaredPathRefusal('~/')).toBe('home_root');
    // Wildcards and separators of `--allow-fs-*`: they would widen access beyond the path shown.
    for (const path of [
      '/opt/*',
      '~/Documents/a?',
      '~/Notes,/etc',
      '~/a"b',
      '~/a\nb',
      '~/a\u0000b',
    ]) {
      expect(declaredPathRefusal(path)).toBe('metachar');
    }
    for (const path of ['/', '~', 'relative', '~/a/../../b']) {
      expect(
        permissionsSchema.safeParse({ ...base, files: [{ path, access: 'read' }] }).success,
      ).toBe(false);
    }
    expect(
      permissionsSchema.safeParse({ ...base, files: [{ path: '~/x', access: 'write' }] }).success,
    ).toBe(false);
  });

  it('variables: a valid name, never those of the host nor those that change the sandbox', () => {
    expect(envNameRefusal('HOME')).toBeNull();
    for (const name of [
      'NODE_OPTIONS',
      'node_options',
      'ELECTRON_RUN_AS_NODE',
      'SYNAPLUG_DIR',
      'DYLD_INSERT_LIBRARIES',
      'LD_PRELOAD',
      'HTTPS_PROXY',
    ]) {
      expect(envNameRefusal(name)).toBe('reserved');
      expect(permissionsSchema.safeParse({ ...base, env: [name] }).success).toBe(false);
    }
    expect(permissionsSchema.safeParse({ ...base, env: ['A B'] }).success).toBe(false);
    // A name that suggests a secret: a connector receives its secrets through `host.secrets`, never through the environment.
    for (const name of [
      'OPENAI_API_KEY',
      'GITHUB_TOKEN',
      'AWS_SECRET_ACCESS_KEY',
      'DB_PASSWORD',
      'NPM_AUTH',
    ]) {
      expect(envNameRefusal(name)).toBe('secret_like');
      expect(permissionsSchema.safeParse({ ...base, env: [name] }).success).toBe(false);
    }
    expect(envNameRefusal('PATH')).toBeNull();
  });

  it('processes: a name or an absolute path', () => {
    expect(
      permissionsSchema.safeParse({ ...base, processes: ['git', '/usr/bin/git'] }).success,
    ).toBe(true);
    expect(permissionsSchema.safeParse({ ...base, processes: ['bin/sh -c x'] }).success).toBe(
      false,
    );
  });

  it('no unknown permission', () => {
    expect(permissionsSchema.safeParse({ ...base, clipboard: true }).success).toBe(false);
  });
});

describe('permissions: computed level and consent', () => {
  it('"isolated", "files", "unsandboxed"', () => {
    expect(permissionLevelOf(base)).toBe('isolated');
    expect(permissionLevelOf({ ...base, network: ['loopback'], env: ['HOME'] })).toBe('isolated');
    expect(permissionLevelOf({ ...base, files: [{ path: '~/x', access: 'read' }] })).toBe('files');
    expect(
      permissionLevelOf({ ...base, files: [{ path: '~/x', access: 'read' }], processes: ['git'] }),
    ).toBe('unsandboxed');
  });

  it('consent is required from "files" up, and for a kept variable', () => {
    expect(needsConsent(base)).toBe(false);
    expect(needsConsent({ ...base, files: [{ path: '~/x', access: 'read' }] })).toBe(true);
    expect(needsConsent({ ...base, env: ['HOME'] })).toBe(true);
  });

  it('a consent covers what is declared; a new or widened permission asks again', () => {
    const granted = consentScopeOf({
      ...base,
      files: [{ path: '~/x', access: 'read' }],
      processes: ['git'],
    });
    expect(
      consentCovers(granted, consentScopeOf({ ...base, files: [{ path: '~/x', access: 'read' }] })),
    ).toBe(true);
    expect(
      consentCovers(
        granted,
        consentScopeOf({ ...base, files: [{ path: '~/x', access: 'read-write' }] }),
      ),
    ).toBe(false);
    expect(
      consentCovers(granted, consentScopeOf({ ...base, files: [{ path: '~/y', access: 'read' }] })),
    ).toBe(false);
    expect(consentCovers(granted, consentScopeOf({ ...base, processes: ['git', 'ffmpeg'] }))).toBe(
      false,
    );
    expect(consentCovers(granted, consentScopeOf({ ...base, env: ['HOME'] }))).toBe(false);
    expect(consentCovers(null, consentScopeOf(base))).toBe(true);
    expect(consentCovers(null, granted)).toBe(false);
  });

  it('the canonical form sorts, deduplicates and keeps the widest access', () => {
    expect(
      consentScopeOf({
        ...base,
        files: [
          { path: '~/b', access: 'read' },
          { path: '~/a', access: 'read' },
          { path: '~/b', access: 'read-write' },
        ],
        processes: ['z', 'a', 'z'],
      }),
    ).toEqual({
      files: [
        { path: '~/a', access: 'read' },
        { path: '~/b', access: 'read-write' },
      ],
      processes: ['a', 'z'],
      env: [],
    });
  });
});
