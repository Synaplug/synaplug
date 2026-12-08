import { describe, expect, it, vi } from 'vitest';
import { createMemoryChannel, createMessageChannelPair } from '../src/transport.ts';

describe.each([
  ['the in-memory channel', createMemoryChannel],
  ['the MessageChannel pair', createMessageChannelPair],
])('%s', (_name, createPair) => {
  it('delivers copies, in order, in both directions', async () => {
    const { host, connector } = createPair();
    const toConnector: unknown[] = [];
    const toHost: unknown[] = [];
    connector.onMessage((message) => toConnector.push(message));
    host.onMessage((message) => toHost.push(message));

    const first = { jsonrpc: '2.0', method: 'a', params: { n: 1 } };
    host.send(first);
    host.send({ jsonrpc: '2.0', method: 'b' });
    connector.send({ jsonrpc: '2.0', id: 1, result: null });
    first.params.n = 2;

    await vi.waitFor(() => expect(toConnector).toHaveLength(2));
    await vi.waitFor(() => expect(toHost).toHaveLength(1));
    expect(toConnector).toEqual([
      { jsonrpc: '2.0', method: 'a', params: { n: 1 } },
      { jsonrpc: '2.0', method: 'b' },
    ]);
    expect(toHost).toEqual([{ jsonrpc: '2.0', id: 1, result: null }]);
    host.close();
  });

  it('closes both ends at once', async () => {
    const { host, connector } = createPair();
    const hostClosed = vi.fn();
    const connectorClosed = vi.fn();
    host.onClose(hostClosed);
    connector.onClose(connectorClosed);

    connector.close();
    connector.close();
    expect(() => connector.send({ jsonrpc: '2.0', method: 'a' })).toThrow('channel closed');
    await vi.waitFor(() => expect(hostClosed).toHaveBeenCalledTimes(1));
    await vi.waitFor(() => expect(connectorClosed).toHaveBeenCalledTimes(1));
    expect(() => host.send({ jsonrpc: '2.0', method: 'a' })).toThrow('channel closed');

    // A listener added after the close is still called.
    const late = vi.fn();
    host.onClose(late);
    await vi.waitFor(() => expect(late).toHaveBeenCalledTimes(1));
  });
});
