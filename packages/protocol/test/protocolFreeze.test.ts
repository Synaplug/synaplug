import * as fs from 'fs';
import * as path from 'path';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import {
  CORE_NOTIFICATIONS,
  CORE_REQUESTS,
  NOTIFICATION_SCHEMAS,
  PLUGIN_NOTIFICATIONS,
  PLUGIN_REQUESTS,
  REQUEST_SCHEMAS,
  SYNAPLUG_PROTOCOL,
  manifestSchema,
} from '../src/index.js';

/**
 * Freeze of the Synaplug v1 protocol: the shape of every message and of the
 * manifest is compared with its frozen copy `protocol-v1.frozen.json`. Any
 * difference fails: a compatible addition is frozen by rewriting the copy
 * (`SYNAPLUG_FREEZE=write`), while a breaking change bumps the major version
 * of the protocol API (`SYNAPLUG_PROTOCOL_API`) and the protocol number
 * (`SYNAPLUG_PROTOCOL`).
 */

const FROZEN = path.join(import.meta.dirname, 'frozen', 'protocol-v1.frozen.json');

function shapes(): Record<string, unknown> {
  const out: Record<string, unknown> = {
    protocol: SYNAPLUG_PROTOCOL,
    methods: {
      coreRequests: [...CORE_REQUESTS],
      coreNotifications: [...CORE_NOTIFICATIONS],
      pluginRequests: [...PLUGIN_REQUESTS],
      pluginNotifications: [...PLUGIN_NOTIFICATIONS],
    },
  };
  const schema = (s: z.ZodType) => z.toJSONSchema(s, { unrepresentable: 'any', io: 'input' });
  const requests: Record<string, unknown> = {};
  for (const [method, pair] of Object.entries(REQUEST_SCHEMAS)) {
    requests[method] = { params: schema(pair.params), result: schema(pair.result) };
  }
  const notifications: Record<string, unknown> = {};
  for (const [method, params] of Object.entries(NOTIFICATION_SCHEMAS))
    notifications[method] = schema(params);
  out.requests = requests;
  out.notifications = notifications;
  out.manifest = schema(manifestSchema);
  return out;
}

describe('frozen Synaplug v1 protocol', () => {
  it('every method has its schemas, and nothing else does', () => {
    expect(Object.keys(REQUEST_SCHEMAS).sort()).toEqual(
      [...CORE_REQUESTS, ...PLUGIN_REQUESTS].sort(),
    );
    expect(Object.keys(NOTIFICATION_SCHEMAS).sort()).toEqual(
      [...CORE_NOTIFICATIONS, ...PLUGIN_NOTIFICATIONS].sort(),
    );
  });

  it('the shape of the messages and of the manifest matches the frozen copy', () => {
    const current = shapes();
    if (process.env.SYNAPLUG_FREEZE === 'write') {
      fs.writeFileSync(FROZEN, `${JSON.stringify(current, null, 2)}\n`);
    }
    expect(fs.existsSync(FROZEN), 'frozen copy missing').toBe(true);
    const frozen = JSON.parse(fs.readFileSync(FROZEN, 'utf-8')) as unknown;
    expect(JSON.parse(JSON.stringify(current))).toEqual(frozen);
  });
});
