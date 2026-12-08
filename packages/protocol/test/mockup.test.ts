import { describe, expect, it } from 'vitest';
import {
  MOCKUP_CORE_REQUESTS,
  MOCKUP_LIMITS,
  CORE_REQUESTS,
  REQUEST_SCHEMAS,
  mockupCapabilitiesOf,
  mockupEditParamsSchema,
  mockupFilesSchema,
  mockupGenerateParamsSchema,
  mockupOutcomeSchema,
  mockupRecoverResultSchema,
  mockupRefResultSchema,
  remoteRefSchema,
} from '../src/index.js';

/**
 * The `design.mockup` v1 family: grammar of the manifest capabilities and
 * message schemas.
 */

describe('mockupCapabilitiesOf', () => {
  it('reads flags and values, defaults included', () => {
    const verdict = mockupCapabilitiesOf([
      'output.html',
      'output.image',
      'generate',
      'edit.remote',
      'reference.html',
      'design-system.remote',
      'remote-project',
      'recover',
    ]);
    expect(verdict).toEqual({
      ok: true,
      capabilities: {
        output: { html: true, image: true },
        generate: true,
        edit: ['remote'],
        reference: ['html'],
        designSystem: 'remote',
        remoteProject: true,
        recover: true,
        devices: ['DESKTOP', 'MOBILE', 'TABLET', 'AGNOSTIC'],
        pixelRatio: 1,
        maxDurationMs: 5 * 60 * 1000,
        turn: false,
        importImage: false,
        testConnection: false,
        extensions: [],
      },
    });
  });

  it('protocol 1.1: turn, image import, connection test and provider-specific operations', () => {
    const verdict = mockupCapabilitiesOf([
      'output.html',
      'generate',
      'turn',
      'import-image',
      'test-connection',
      'extension:acme.projects',
      'extension:acme.restoreProject',
      'extension:acme.projects',
    ]);
    expect(verdict.ok).toBe(true);
    if (!verdict.ok) return;
    expect(verdict.capabilities).toMatchObject({
      turn: true,
      importImage: true,
      testConnection: true,
    });
    expect(verdict.capabilities.extensions).toEqual(['acme.projects', 'acme.restoreProject']);
    expect(
      mockupCapabilitiesOf(['output.html', 'generate', 'extension:Acme.projects']),
    ).toMatchObject({ ok: false });
    expect(mockupCapabilitiesOf(['output.html', 'generate', 'extension:'])).toMatchObject({
      ok: false,
    });
    expect(mockupCapabilitiesOf(['output.html', 'generate', 'extension:no-dot'])).toMatchObject({
      ok: false,
    });
    expect(
      mockupCapabilitiesOf(['output.html', 'generate', 'extensions:acme.projects']),
    ).toMatchObject({ ok: false });
  });

  it('declared devices, pixel ratio and time limit; time limit capped at 15 minutes', () => {
    const verdict = mockupCapabilitiesOf([
      'output.image',
      'generate',
      'edit.image',
      'devices:MOBILE,DESKTOP,MOBILE',
      'pixel-ratio:2',
      'max-duration-ms:3600000',
    ]);
    expect(verdict.ok).toBe(true);
    if (!verdict.ok) return;
    expect(verdict.capabilities.devices).toEqual(['MOBILE', 'DESKTOP']);
    expect(verdict.capabilities.pixelRatio).toBe(2);
    expect(verdict.capabilities.maxDurationMs).toBe(MOCKUP_LIMITS.maxDurationMs);
    expect(verdict.capabilities.edit).toEqual(['image']);
    expect(verdict.capabilities.designSystem).toBeNull();
  });

  it.each([
    [['output.html', 'generate', 'fly'], /unknown capability: fly/],
    [['output.html', 'generate', 'color:blue'], /unknown capability: color:blue/],
    [['output.html', 'generate', 'devices:'], /unknown devices/],
    [['output.html', 'generate', 'devices:DESKTOP,WATCH'], /unknown devices/],
    [['output.html', 'generate', 'pixel-ratio:0'], /invalid pixel ratio/],
    [['output.html', 'generate', 'pixel-ratio:5'], /invalid pixel ratio/],
    [['output.html', 'generate', 'pixel-ratio:1.5'], /invalid pixel ratio/],
    [['output.html', 'generate', 'max-duration-ms:999'], /invalid maximum duration/],
    [['output.html', 'generate', 'max-duration-ms:abc'], /invalid maximum duration/],
    [['generate'], /no output declared/],
    [['output.html', 'generate', 'edit.image'], /edit.image without output.image/],
    [['output.image', 'generate', 'design-system.remote', 'design-system.prompt'], /together/],
    [['output.image', 'edit.image'], /neither generate nor recover/],
  ])('rejects an inconsistent set: %j', (features, reason) => {
    const verdict = mockupCapabilitiesOf(features);
    expect(verdict.ok).toBe(false);
    if (!verdict.ok) expect(verdict.reason).toMatch(reason);
  });

  it('a provider that only reads back (recover) is accepted', () => {
    const verdict = mockupCapabilitiesOf(['output.image', 'recover']);
    expect(verdict.ok && verdict.capabilities.generate).toBe(false);
  });
});

describe('design.mockup v1 messages', () => {
  it('every method of the family is a host request, and the family is served', () => {
    for (const method of MOCKUP_CORE_REQUESTS) {
      expect(CORE_REQUESTS).toContain(method);
      expect(REQUEST_SCHEMAS[method]).toBeDefined();
    }
  });

  const request = { prompt: 'A landing page', language: 'en' as const };

  it('the project key is opaque: hexadecimal, never a path', () => {
    expect(
      mockupGenerateParamsSchema.safeParse({
        connectionId: 'default',
        projectKey: 'a'.repeat(32),
        request,
      }).success,
    ).toBe(true);
    expect(
      mockupGenerateParamsSchema.safeParse({
        connectionId: 'default',
        projectKey: '/home/user/project',
        request,
      }).success,
    ).toBe(false);
    expect(
      mockupGenerateParamsSchema.safeParse({ connectionId: 'default', projectKey: 'abc', request })
        .success,
    ).toBe(false);
  });

  it('an image is a bounded Uint8Array, never a string', () => {
    expect(
      mockupFilesSchema.safeParse({ kind: 'image', image: new Uint8Array([1, 2, 3]) }).success,
    ).toBe(true);
    expect(
      mockupFilesSchema.safeParse({ kind: 'image', image: Buffer.from([1, 2, 3]) }).success,
    ).toBe(true);
    expect(mockupFilesSchema.safeParse({ kind: 'image', image: 'iVBORw0KGgo=' }).success).toBe(
      false,
    );
    expect(
      mockupFilesSchema.safeParse({
        kind: 'image',
        image: new Uint8Array(MOCKUP_LIMITS.imageBytes + 1),
      }).success,
    ).toBe(false);
    const target = { image: 'AAAA', mediaType: 'image/png' };
    expect(
      mockupEditParamsSchema.safeParse({
        connectionId: 'c',
        projectKey: 'f'.repeat(32),
        request,
        target,
      }).success,
    ).toBe(false);
  });

  it('the remote reference is bounded', () => {
    expect(
      remoteRefSchema.safeParse({ project: 'p', screen: 's', n: 2, ok: true, none: null }).success,
    ).toBe(true);
    expect(remoteRefSchema.safeParse({ deep: { x: 1 } }).success).toBe(false);
    const big = Object.fromEntries(
      Array.from({ length: 8 }, (_, i) => [`k${i}`, 'x'.repeat(4_000)]),
    );
    expect(remoteRefSchema.safeParse(big).success).toBe(false);
  });

  it('outcomes: delivered, empty, unavailable, lost, failed', () => {
    expect(
      mockupOutcomeSchema.safeParse({
        status: 'delivered',
        files: { kind: 'html', html: '<body>x</body>' },
      }).success,
    ).toBe(true);
    expect(mockupOutcomeSchema.safeParse({ status: 'empty' }).success).toBe(true);
    expect(mockupOutcomeSchema.safeParse({ status: 'lost', kind: 'timeout' }).success).toBe(true);
    expect(
      mockupOutcomeSchema.safeParse({
        status: 'unavailable',
        kind: 'quota',
        detail: 'quota exhausted',
      }).success,
    ).toBe(true);
    expect(
      mockupOutcomeSchema.safeParse({
        status: 'failed',
        kind: 'rejected',
        refusal: 'target_gone',
        uncertain: true,
      }).success,
    ).toBe(true);
    // A "cancelled" status belongs to the host only, never on the wire.
    expect(mockupOutcomeSchema.safeParse({ status: 'cancelled' }).success).toBe(false);
    expect(mockupOutcomeSchema.safeParse({ status: 'failed', kind: 'unknown' }).success).toBe(
      false,
    );
    expect(
      mockupOutcomeSchema.safeParse({
        status: 'failed',
        kind: 'network',
        detail: 'x'.repeat(MOCKUP_LIMITS.detailChars + 1),
      }).success,
    ).toBe(false);
    expect(mockupRecoverResultSchema.safeParse({ status: 'failed', kind: 'auth' }).success).toBe(
      true,
    );
    expect(mockupRefResultSchema.safeParse({ ref: null, reason: 'no_project' }).success).toBe(true);
  });
});

describe('protocol 1.1 additions', () => {
  it('mockup.openTurn: path never requested, bounded mockups, two outcomes', () => {
    const params = {
      connectionId: 'default',
      projectKey: 'a'.repeat(32),
      language: 'fr',
      announce: true,
      projectTitle: 'My project',
      mockups: [
        {
          remote: { project: '123', screenId: 'abc', account: 'f'.repeat(16) },
          createdAt: '2026-11-01T00:00:00Z',
        },
      ],
      priorState: '{"mappings":[]}',
    };
    expect(REQUEST_SCHEMAS['mockup.openTurn'].params.safeParse(params).success).toBe(true);
    const tooMany = {
      ...params,
      mockups: Array.from({ length: MOCKUP_LIMITS.turnMockups + 1 }, () => params.mockups[0]),
    };
    expect(REQUEST_SCHEMAS['mockup.openTurn'].params.safeParse(tooMany).success).toBe(false);
    const result = REQUEST_SCHEMAS['mockup.openTurn'].result;
    expect(
      result.safeParse({
        status: 'ready',
        scope: { project: '123', accounts: ['f'.repeat(16)] },
        importAvailable: true,
      }).success,
    ).toBe(true);
    expect(
      result.safeParse({ status: 'refused', reason: 'not_configured', text: 'No key.' }).success,
    ).toBe(true);
    expect(result.safeParse({ status: 'refused', reason: 'other', text: 'x' }).success).toBe(false);
  });

  it('mockup.importImage, mockup.testConnection and mockup.extension', () => {
    const image = new Uint8Array([1, 2, 3]);
    expect(
      REQUEST_SCHEMAS['mockup.importImage'].params.safeParse({
        connectionId: 'default',
        projectKey: 'b'.repeat(32),
        image,
        mediaType: 'image/png',
        title: 'Logo',
      }).success,
    ).toBe(true);
    expect(
      REQUEST_SCHEMAS['mockup.importImage'].result.safeParse({
        status: 'cached',
        remote: { screen: 'x', imported: true },
      }).success,
    ).toBe(true);
    expect(
      REQUEST_SCHEMAS['mockup.importImage'].result.safeParse({
        status: 'failed',
        failure: { kind: 'too-large' },
      }).success,
    ).toBe(true);
    expect(
      REQUEST_SCHEMAS['mockup.testConnection'].result.safeParse({
        state: 'auth',
        detail: 'key refused',
      }).success,
    ).toBe(true);
    const extension = REQUEST_SCHEMAS['mockup.extension'].params;
    expect(
      extension.safeParse({
        connectionId: 'default',
        projectKey: 'c'.repeat(32),
        name: 'acme.projects',
        payload: {},
      }).success,
    ).toBe(true);
    expect(
      extension.safeParse({
        connectionId: 'default',
        projectKey: 'c'.repeat(32),
        name: '../projects',
        payload: {},
      }).success,
    ).toBe(false);
  });

  it('the states of mockup.testConnection are those of ai.testConnection', async () => {
    const { CONNECTION_STATES, MOCKUP_CONNECTION_STATES } = await import('../src/index.js');
    expect([...MOCKUP_CONNECTION_STATES]).toEqual([...CONNECTION_STATES]);
  });

  it('files: optional screen type and design tokens; optional deadline and recovery reason', () => {
    expect(
      mockupFilesSchema.safeParse({
        kind: 'html',
        html: '<p>x</p>',
        screenType: 'IMAGE',
        designTokens: { a: 1 },
      }).success,
    ).toBe(true);
    expect(
      mockupGenerateParamsSchema.safeParse({
        connectionId: 'default',
        projectKey: 'd'.repeat(32),
        request: { prompt: 'x', language: 'en' },
        deadlineAt: Date.now() + 1000,
      }).success,
    ).toBe(true);
    expect(
      mockupRecoverResultSchema.safeParse({
        status: 'failed',
        kind: 'auth',
        reason: 'other_account',
      }).success,
    ).toBe(true);
  });
});
