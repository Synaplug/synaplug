import { describe, expect, it, vi } from 'vitest';
import {
  CORE_NOTIFICATIONS,
  CORE_REQUESTS,
  PLUGIN_NOTIFICATIONS,
  PLUGIN_REQUESTS,
  RPC_ERRORS,
  RpcCallError,
  RpcPeer,
} from '../src/index.js';

/** Two peers linked in memory, like the host and a connector. */
function pair(options: { lossy?: boolean } = {}) {
  const coreErrors: string[] = [];
  const pluginErrors: string[] = [];
  const toPlugin: unknown[] = [];
  const toCore: unknown[] = [];
  const core: RpcPeer = new RpcPeer({
    send: (message) => {
      toPlugin.push(message);
      if (!options.lossy) queueMicrotask(() => plugin.receive(JSON.parse(JSON.stringify(message))));
    },
    accepts: { requests: PLUGIN_REQUESTS, notifications: PLUGIN_NOTIFICATIONS },
    newAbortController: () => new AbortController(),
    onProtocolError: (detail) => coreErrors.push(detail),
  });
  const plugin: RpcPeer = new RpcPeer({
    send: (message) => {
      toCore.push(message);
      queueMicrotask(() => core.receive(JSON.parse(JSON.stringify(message))));
    },
    accepts: { requests: CORE_REQUESTS, notifications: CORE_NOTIFICATIONS },
    newAbortController: () => new AbortController(),
    onProtocolError: (detail) => pluginErrors.push(detail),
  });
  return { core, plugin, coreErrors, pluginErrors, toPlugin, toCore };
}

const chatParams = {
  connectionId: 'c1',
  model: 'm',
  request: {
    systemPrompt: 's',
    messages: [{ role: 'user' as const, content: [{ type: 'text' as const, text: 'hello' }] }],
    stream: true,
  },
};

describe('RpcPeer', () => {
  it('a request, its streaming notifications, then its validated result', async () => {
    const { core, plugin } = pair();
    const deltas: string[] = [];
    core.on('ai.delta', (params) => deltas.push(params.text));
    plugin.handle('ai.chat', async (_params, { id }) => {
      plugin.notify('ai.delta', { id, type: 'delta', text: 'hel' });
      plugin.notify('ai.delta', { id, type: 'delta', text: 'lo' });
      return { content: [{ type: 'text', text: 'hello' }], finishReason: 'stop' };
    });
    const result = await core.request('ai.chat', chatParams);
    expect(result).toEqual({ content: [{ type: 'text', text: 'hello' }], finishReason: 'stop' });
    expect(deltas).toEqual(['hel', 'lo']);
  });

  it('cancellation sends $/cancelRequest, rejects at once and aborts the connector signal', async () => {
    const { core, plugin, toPlugin } = pair();
    let seen: AbortSignal | undefined;
    plugin.handle('ai.chat', (_params, { signal }) => {
      seen = signal;
      return new Promise(() => undefined);
    });
    const controller = new AbortController();
    const call = core.request('ai.chat', chatParams, controller.signal);
    await new Promise((resolve) => setTimeout(resolve, 0));
    controller.abort();
    await expect(call).rejects.toMatchObject({ code: RPC_ERRORS.REQUEST_CANCELLED });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(seen?.aborted).toBe(true);
    expect(toPlugin.some((m) => (m as { method?: string }).method === '$/cancelRequest')).toBe(
      true,
    );
  });

  it('a connector error comes back typed, with its data', async () => {
    const { core, plugin } = pair();
    plugin.handle('ai.chat', () => {
      throw new RpcCallError({
        code: RPC_ERRORS.PROVIDER_ERROR,
        message: 'rate limited',
        data: { kind: 'RATE_LIMIT', retryAfterMs: 2000 },
      });
    });
    await expect(core.request('ai.chat', chatParams)).rejects.toMatchObject({
      code: RPC_ERRORS.PROVIDER_ERROR,
      data: { kind: 'RATE_LIMIT', retryAfterMs: 2000 },
    });
  });

  it('a result out of contract is refused by the serving side itself', async () => {
    const { core, plugin } = pair();
    plugin.handle('ai.chat', () => ({ content: 'text' }) as never);
    await expect(core.request('ai.chat', chatParams)).rejects.toMatchObject({
      code: RPC_ERRORS.INTERNAL_ERROR,
    });
  });

  it('a method this side does not serve is refused', async () => {
    const { core, plugin } = pair();
    // The connector is not allowed to call ai.chat on the host.
    await expect(plugin.request('ai.chat', chatParams)).rejects.toMatchObject({
      code: RPC_ERRORS.METHOD_NOT_FOUND,
    });
    // The host serves host.secrets.get only once it has registered a handler.
    await expect(
      plugin.request('host.secrets.get', { connectionId: 'c', field: 'apiKey' }),
    ).rejects.toMatchObject({
      code: RPC_ERRORS.METHOD_NOT_FOUND,
    });
    core.handle('host.secrets.get', () => ({ value: 'k' }));
    await expect(
      plugin.request('host.secrets.get', { connectionId: 'c', field: 'apiKey' }),
    ).resolves.toEqual({ value: 'k' });
  });

  it('invalid params are not sent', async () => {
    const { core, toPlugin } = pair();
    await expect(
      core.request('ai.chat', { connectionId: '', model: 'm' } as never),
    ).rejects.toMatchObject({
      code: RPC_ERRORS.INVALID_PARAMS,
    });
    expect(toPlugin).toEqual([]);
  });

  it('an invalid message is a protocol error', () => {
    const { core, coreErrors } = pair();
    core.receive({
      jsonrpc: '2.0',
      method: 'ai.delta',
      params: { id: 1, type: 'oops', text: 'x' },
    });
    core.receive('garbage');
    core.receive({ jsonrpc: '2.0', method: 'connections.changed', params: { connections: [] } });
    expect(coreErrors).toEqual([
      'invalid notification: ai.delta',
      'invalid JSON-RPC message',
      'notification not accepted: connections.changed',
    ]);
  });

  it('close rejects pending calls and aborts requests being served', async () => {
    const { core } = pair({ lossy: true });
    const call = core.request('$/ping', undefined);
    core.close('connector stopped');
    await expect(call).rejects.toMatchObject({ message: 'connector stopped' });
    await expect(core.request('$/ping', undefined)).rejects.toMatchObject({
      message: 'connector stopped',
    });
  });

  it('a late response to a cancelled call is ignored', async () => {
    const { core } = pair({ lossy: true });
    const spy = vi.fn();
    const controller = new AbortController();
    const call = core.request('$/ping', undefined, controller.signal).catch(spy);
    controller.abort();
    await call;
    core.receive({ jsonrpc: '2.0', id: 1, result: { ok: true } });
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
