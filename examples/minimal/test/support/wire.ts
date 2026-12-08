import {
  CORE_NOTIFICATIONS,
  CORE_REQUESTS,
  NOTIFICATION_SCHEMAS,
  PLUGIN_NOTIFICATIONS,
  PLUGIN_REQUESTS,
  REQUEST_SCHEMAS,
  classifyRpcMessage,
  type NotificationMethod,
  type RequestMethod,
  type RpcId,
} from '@synaplug/protocol';
import { expect } from 'vitest';
import type { z } from 'zod';
import type { Transport, TransportPair } from '../../src/transport.ts';

export type Side = 'host' | 'connector';

/** One message as it was sent on the channel. */
export interface WireEntry {
  from: Side;
  message: unknown;
}

/** The pair, with every message each end sends recorded (as a copy) in `log`. */
export function recorded(pair: TransportPair): { pair: TransportPair; log: WireEntry[] } {
  const log: WireEntry[] = [];
  const tap = (transport: Transport, from: Side): Transport => ({
    ...transport,
    send(message) {
      // Recorded first: the other end may answer before `send` returns.
      const entry = { from, message: structuredClone(message) };
      log.push(entry);
      try {
        transport.send(message);
      } catch (error) {
        log.splice(log.indexOf(entry), 1);
        throw error;
      }
    },
  });
  return {
    pair: { host: tap(pair.host, 'host'), connector: tap(pair.connector, 'connector') },
    log,
  };
}

const ROLES = {
  host: { requests: CORE_REQUESTS, notifications: CORE_NOTIFICATIONS },
  connector: { requests: PLUGIN_REQUESTS, notifications: PLUGIN_NOTIFICATIONS },
} as const;

const other = (side: Side): Side => (side === 'host' ? 'connector' : 'host');

const ok = (schema: z.ZodType, value: unknown, what: string) => {
  const parsed = schema.safeParse(value);
  expect(parsed.success, `${what}: ${parsed.error?.message ?? ''}`).toBe(true);
};

/**
 * Checks every recorded message against the package's schemas: the JSON-RPC
 * envelope, the direction of each method, its params, and each result
 * against the method of the request it answers. Also checks that every
 * response, `ai.delta` and `$/cancelRequest` cites a request that was sent.
 */
export function checkWire(log: readonly WireEntry[]): void {
  const requests: Record<Side, Map<RpcId, RequestMethod>> = {
    host: new Map(),
    connector: new Map(),
  };
  for (const { from, message } of log) {
    const what = `${from}: ${JSON.stringify(message)}`;
    const classified = classifyRpcMessage(message);
    expect(classified, what).not.toBeNull();
    if (!classified) continue;
    switch (classified.kind) {
      case 'request': {
        const { id, method, params } = classified.message;
        expect(ROLES[from].requests as readonly string[], what).toContain(method);
        ok(REQUEST_SCHEMAS[method as RequestMethod].params, params, what);
        expect(requests[from].has(id), `${what}: id reused`).toBe(false);
        requests[from].set(id, method as RequestMethod);
        break;
      }
      case 'notification': {
        const { method, params } = classified.message;
        expect(ROLES[from].notifications as readonly string[], what).toContain(method);
        ok(NOTIFICATION_SCHEMAS[method as NotificationMethod], params, what);
        const cited = (params as { id?: RpcId }).id;
        // A delta streams a call of the other side; a cancellation cancels one of the sender's calls.
        if (method === 'ai.delta' && cited !== undefined)
          expect(requests[other(from)].get(cited), `${what}: streams no ai.chat`).toBe('ai.chat');
        if (method === '$/cancelRequest' && cited !== undefined)
          expect(requests[from].has(cited), `${what}: cancels no request`).toBe(true);
        break;
      }
      case 'success': {
        const method = requests[other(from)].get(classified.message.id);
        expect(method, `${what}: answers no request`).toBeDefined();
        if (method) ok(REQUEST_SCHEMAS[method].result, classified.message.result, what);
        break;
      }
      case 'failure': {
        const { id } = classified.message;
        expect(id !== null && requests[other(from)].has(id), `${what}: answers no request`).toBe(
          true,
        );
        break;
      }
    }
  }
}

/** The methods of the recorded requests and notifications, in order, each with its sender. */
export function methodsOf(log: readonly WireEntry[]): string[] {
  return log.flatMap(({ from, message }) => {
    const method = (message as { method?: unknown }).method;
    return typeof method === 'string' ? [`${from} ${method}`] : [];
  });
}
