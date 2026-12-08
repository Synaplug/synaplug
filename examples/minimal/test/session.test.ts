import {
  RPC_ERRORS,
  RpcCallError,
  type ChatParams,
  type HostLogParams,
  type RpcId,
} from '@synaplug/protocol';
import { describe, expect, it, vi } from 'vitest';
import { ECHO_MODEL, startConnector, type ConnectorOptions } from '../src/connector.ts';
import {
  ManifestRefusedError,
  loadManifest,
  openSession,
  type HostConnection,
} from '../src/host.ts';
import {
  createMemoryChannel,
  createMessageChannelPair,
  type TransportPair,
} from '../src/transport.ts';
import { checkWire, methodsOf, recorded, type WireEntry } from './support/wire.ts';

const MANIFEST_FILE = new URL('../src/manifest.json', import.meta.url);
const CONNECTIONS: HostConnection[] = [
  { id: 'main', name: 'Main', secrets: { apiKey: 'test-key' } },
];

const chatParams = (text: string, stream = true): ChatParams => ({
  connectionId: 'main',
  model: ECHO_MODEL.id,
  request: {
    systemPrompt: 'Repeat the user.',
    messages: [{ role: 'user', content: [{ type: 'text', text }] }],
    stream,
  },
});

/** The connector's `REQUEST_CANCELLED` answers, by request id. */
const cancelledAnswers = (log: readonly WireEntry[]): RpcId[] =>
  log.flatMap(({ from, message }) => {
    const { id, error } = message as { id?: RpcId; error?: { code: number } };
    return from === 'connector' && error?.code === RPC_ERRORS.REQUEST_CANCELLED && id !== undefined
      ? [id]
      : [];
  });

async function setUp(
  createPair: () => TransportPair,
  options: { connector?: ConnectorOptions; connections?: HostConnection[] } = {},
) {
  const { pair, log } = recorded(createPair());
  const connector = startConnector(pair.connector, options.connector);
  const logs: HostLogParams[] = [];
  const session = await openSession({
    manifest: await loadManifest(MANIFEST_FILE),
    transport: pair.host,
    connections: options.connections ?? CONNECTIONS,
    onLog: (entry) => logs.push(entry),
  });
  return { session, connector, log, logs };
}

describe.each([
  ['in memory', createMemoryChannel],
  ['over a MessageChannel', createMessageChannelPair],
])('a session %s', (_channel, createPair) => {
  it('runs from initialize to shutdown, every message within the schemas', async () => {
    const { session, connector, log, logs } = await setUp(createPair);
    expect(session.families).toEqual([{ family: 'ai.chat', version: 1 }]);

    await session.ping();
    expect(await session.listModels('main')).toEqual([ECHO_MODEL]);

    // A streamed conversation: the deltas come first, then the whole text.
    const deltas: string[] = [];
    const result = await session.chat(chatParams('hello streaming world'), {
      onDelta: (delta) => deltas.push(delta.text),
    });
    expect(deltas).toEqual(['hello ', 'streaming ', 'world']);
    expect(result).toEqual({
      content: [{ type: 'text', text: 'hello streaming world' }],
      finishReason: 'stop',
    });
    expect(logs).toEqual([
      { level: 'info', code: 'chat.start', fields: { model: 'echo-1', stream: true } },
    ]);

    // A cancelled conversation: the call rejects at once, the connector answers REQUEST_CANCELLED.
    const controller = new AbortController();
    const cancelled = session.chat(chatParams('never answered'), { signal: controller.signal });
    controller.abort();
    await expect(cancelled).rejects.toMatchObject({ code: RPC_ERRORS.REQUEST_CANCELLED });
    await vi.waitFor(() => expect(cancelledAnswers(log)).toHaveLength(1));

    await session.shutdown();
    await connector.closed;
    expect(connector.peer.isClosed).toBe(true);
    await expect(session.ping()).rejects.toBeInstanceOf(RpcCallError);

    expect(methodsOf(log)).toEqual([
      'host initialize',
      'host $/ping',
      'host ai.listModels',
      'connector host.secrets.get',
      'host ai.chat',
      'connector host.secrets.get',
      'connector host.log',
      'connector ai.delta',
      'connector ai.delta',
      'connector ai.delta',
      'host ai.chat',
      'host $/cancelRequest',
      'connector host.secrets.get',
      'host shutdown',
    ]);
    checkWire(log);
  });

  it('cancels a call in the middle of its stream', async () => {
    // A long pause after each chunk: only the cancellation can end it.
    const { session, log } = await setUp(createPair, { connector: { chunkDelayMs: 60_000 } });
    const controller = new AbortController();
    const deltas: string[] = [];
    const call = session.chat(chatParams('one two three'), {
      signal: controller.signal,
      onDelta: (delta) => {
        deltas.push(delta.text);
        controller.abort();
      },
    });
    await expect(call).rejects.toMatchObject({ code: RPC_ERRORS.REQUEST_CANCELLED });
    await vi.waitFor(() => expect(cancelledAnswers(log)).toHaveLength(1));
    expect(deltas).toEqual(['one ']);
    await session.shutdown();
    checkWire(log);
  });

  it('answers without deltas when the host does not ask for a stream', async () => {
    const { session, log } = await setUp(createPair);
    const deltas: string[] = [];
    const result = await session.chat(chatParams('plain', false), {
      onDelta: (delta) => deltas.push(delta.text),
    });
    expect(result.content).toEqual([{ type: 'text', text: 'plain' }]);
    expect(deltas).toEqual([]);
    await session.shutdown();
    checkWire(log);
  });

  it('reports a provider failure with its class', async () => {
    const { session, log } = await setUp(createPair, {
      connections: [{ id: 'main', name: 'Main', secrets: {} }],
    });
    await expect(session.listModels('main')).rejects.toMatchObject({
      code: RPC_ERRORS.PROVIDER_ERROR,
      data: { kind: 'AUTH_ERROR' },
    });
    await expect(
      session.chat({ ...chatParams('hello'), model: 'no-such-model' }),
    ).rejects.toMatchObject({
      code: RPC_ERRORS.PROVIDER_ERROR,
      data: { kind: 'MODEL_NOT_FOUND' },
    });
    await session.shutdown();
    checkWire(log);
  });

  it("refuses a secret outside the connector's own secret fields", async () => {
    const { session, connector, log } = await setUp(createPair);
    const refused = { code: RPC_ERRORS.HOST_REFUSED };
    await expect(
      connector.peer.request('host.secrets.get', { connectionId: 'other', field: 'apiKey' }),
    ).rejects.toMatchObject(refused);
    await expect(
      connector.peer.request('host.secrets.get', { connectionId: 'main', field: 'token' }),
    ).rejects.toMatchObject(refused);
    await session.shutdown();
    checkWire(log);
  });
});

describe('the host judges the manifest first', () => {
  it.each([
    ['a protocol range it does not serve', { protocol: '^2.0.0' }, 'protocol_not_covered'],
    ['an unknown field', { extra: true }, 'invalid'],
    [
      'no family it knows',
      { capabilities: [{ family: 'ai.other', version: 1 }] },
      'no_known_family',
    ],
  ])('refuses %s, before sending anything', async (_case, change, reason) => {
    const manifest = { ...((await loadManifest(MANIFEST_FILE)) as object), ...change };
    const { pair, log } = recorded(createMemoryChannel());
    startConnector(pair.connector);
    const opening = openSession({ manifest, transport: pair.host, connections: CONNECTIONS });
    await expect(opening).rejects.toBeInstanceOf(ManifestRefusedError);
    await expect(opening).rejects.toMatchObject({ refusal: { reason } });
    expect(log).toEqual([]);
    pair.host.close();
  });
});
