/**
 * A minimal Synaplug connector, written with `@synaplug/protocol` only.
 *
 * It serves the `ai.chat` v1 family with one made-up model, `echo-1`, which
 * answers with the text of the last user message. The model is deterministic
 * and calls no provider, so the example runs offline.
 *
 * Served methods: `initialize`, `$/ping`, `shutdown`, `ai.listModels` and
 * `ai.chat` (with `ai.delta` streaming). `RpcPeer` answers every other method
 * of the protocol with `METHOD_NOT_FOUND`, validates every message against
 * the package's schemas, and turns `$/cancelRequest` into an `AbortSignal`.
 */

import { setTimeout as sleep } from 'node:timers/promises';
import {
  CORE_NOTIFICATIONS,
  CORE_REQUESTS,
  RPC_ERRORS,
  RpcCallError,
  RpcPeer,
  type ChatRequest,
  type ConnectionView,
  type ModelEntry,
  type ProviderErrorKind,
} from '@synaplug/protocol';
import type { Transport } from './transport.ts';

/** The only model of this connector. Its id carries no prefix: the host adds its own. */
export const ECHO_MODEL = {
  id: 'echo-1',
  displayName: 'Echo',
  capabilities: {
    contextWindow: 8_192,
    maxOutput: 8_192,
    vision: false,
    tools: 'no',
    forcedToolChoice: 'no',
    reasoning: false,
    promptCache: false,
    streaming: true,
    // Protocol 1.1: the model runs locally and costs nothing per call.
    costPerCall: 'none',
  },
  origin: 'declared',
} satisfies ModelEntry;

/** The secret field declared in `manifest.json` (`connection.fields`). */
export const API_KEY_FIELD = 'apiKey';

export interface ConnectorOptions {
  /**
   * The pause after each streamed chunk, in milliseconds (default 0). A
   * longer pause leaves room to cancel a call in the middle of its stream.
   */
  chunkDelayMs?: number;
}

export interface Connector {
  /** The connector's side of the session. */
  peer: RpcPeer;
  /** Settles when the channel closes: the host has stopped the session. */
  closed: Promise<void>;
}

/** Serves the connector on `transport`, until the host closes the channel. */
export function startConnector(transport: Transport, options: ConnectorOptions = {}): Connector {
  // The host's connections as last sent (`initialize`, then `connections.changed`).
  let connections: ConnectionView[] = [];

  const peer: RpcPeer = new RpcPeer({
    send: (message) => transport.send(message),
    // What this side may RECEIVE: the calls and notifications a host sends.
    accepts: { requests: CORE_REQUESTS, notifications: CORE_NOTIFICATIONS },
    newAbortController: () => new AbortController(),
    // A message that breaks the protocol means the host is faulty: stop talking to it.
    onProtocolError: () => transport.close(),
  });
  transport.onMessage((message) => peer.receive(message));
  const closed = new Promise<void>((resolve) =>
    transport.onClose(() => {
      // Rejects pending `host.*` calls and aborts the requests being served.
      peer.close('channel closed');
      resolve();
    }),
  );

  peer.handle('initialize', (params) => {
    connections = params.connections;
    return {
      // Serve `ai.chat` v1 if the host asked for it.
      families: params.families.includes('ai.chat') ? [{ family: 'ai.chat', version: 1 }] : [],
      // There is no SDK here: this names the code that speaks the protocol.
      sdkVersion: 'example-minimal/0.1.0',
      // Whether this process runs under the Node.js permission model, unable to write to `/`.
      sandbox: {
        permission: process.permission !== undefined && !process.permission.has('fs.write', '/'),
      },
    };
  });

  peer.handle('$/ping', () => ({ ok: true }));

  // Nothing to release. The host closes the channel once it has the response.
  peer.handle('shutdown', () => null);

  peer.on('connections.changed', (params) => {
    connections = params.connections;
  });

  peer.handle('ai.listModels', async ({ connectionId }) => {
    await requireApiKey(connectionId);
    return { models: [ECHO_MODEL] };
  });

  peer.handle('ai.chat', async ({ connectionId, model, request }, { signal, id }) => {
    if (model !== ECHO_MODEL.id) throw providerError('MODEL_NOT_FOUND', `unknown model: ${model}`);
    await requireApiKey(connectionId);
    signal.throwIfAborted();
    peer.notify('host.log', {
      level: 'info',
      code: 'chat.start',
      fields: { model, stream: request.stream },
    });

    const reply = lastUserText(request);
    if (request.stream) {
      for (const chunk of reply.match(/\S+\s*/g) ?? []) {
        // `id` is the id of this `ai.chat` request: the host routes the delta by it.
        peer.notify('ai.delta', { id, type: 'delta', text: chunk });
        // Rejects as soon as the host sends `$/cancelRequest` for this call.
        await sleep(options.chunkDelayMs ?? 0, undefined, { signal });
      }
    }
    // After a cancellation, throwing is enough: RpcPeer answers `REQUEST_CANCELLED`.
    signal.throwIfAborted();
    // The usage is left out: this model does not count tokens, and absent is not zero.
    return { content: [{ type: 'text', text: reply }], finishReason: 'stop' };
  });

  /**
   * Asks the host for the connection's API key. The call's signal is not
   * passed on: protocol 1.1 declares `$/cancelRequest` from the host to the
   * connector only, and a host that receives it from a connector reports a
   * protocol error (see "Known limitations" in `docs/spec/reference-peer.md`).
   */
  async function requireApiKey(connectionId: string): Promise<string> {
    // The host lists the secrets it holds (`secretsSet`): no need to ask for a missing one.
    const connection = connections.find((candidate) => candidate.id === connectionId);
    if (!connection?.secretsSet.includes(API_KEY_FIELD))
      throw providerError('AUTH_ERROR', 'no API key for this connection');
    const { value } = await peer.request('host.secrets.get', {
      connectionId,
      field: API_KEY_FIELD,
    });
    if (value === null) throw providerError('AUTH_ERROR', 'no API key for this connection');
    return value;
  }

  return { peer, closed };
}

/** The text of the last user message: what `echo-1` answers. */
function lastUserText(request: ChatRequest): string {
  const message = request.messages.filter((candidate) => candidate.role === 'user').at(-1);
  return (message?.content ?? [])
    .flatMap((block) => (block.type === 'text' ? [block.text] : []))
    .join('\n');
}

/** A provider failure: the host reads its class from `data.kind`. */
function providerError(kind: ProviderErrorKind, message: string): RpcCallError {
  return new RpcCallError({ code: RPC_ERRORS.PROVIDER_ERROR, message, data: { kind } });
}
