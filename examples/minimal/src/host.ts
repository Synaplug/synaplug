/**
 * A minimal Synaplug host, written with `@synaplug/protocol` only.
 *
 * It reads a connector's manifest and judges it with `readManifest`, opens a
 * session (`initialize`), serves `host.secrets.get`, receives `host.log`,
 * calls the connector (`$/ping`, `ai.listModels`, `ai.chat` with its
 * `ai.delta` stream and cancellation), then stops it (`shutdown`).
 *
 * The host owns every deadline: `RpcPeer` has no timer, so each call that
 * must not hang gets an `AbortSignal`.
 */

import { readFile } from 'node:fs/promises';
import {
  PLUGIN_NOTIFICATIONS,
  PLUGIN_REQUESTS,
  RPC_ERRORS,
  RpcCallError,
  RpcPeer,
  SYNAPLUG_PROTOCOL,
  SYNAPLUG_PROTOCOL_API,
  readManifest,
  type ChatParams,
  type ChatResult,
  type ConnectionView,
  type DeltaParams,
  type HostLogParams,
  type InitializeResult,
  type ManifestProduct,
  type ManifestRefusal,
  type ModelEntry,
  type RpcId,
  type SynaplugManifest,
} from '@synaplug/protocol';
import type { Transport } from './transport.ts';

/** This host, as it describes itself to `readManifest`: the protocol knows no host. */
export const EXAMPLE_HOST: ManifestProduct = {
  id: 'example-host',
  api: '1.0.0',
  families: { 'ai.chat': 1 },
};

/** A connection as the host stores it, secrets included. */
export interface HostConnection {
  id: string;
  name: string;
  settings?: ConnectionView['settings'];
  /** Secret values by field id. They reach the connector through `host.secrets.get` only. */
  secrets: Record<string, string>;
}

export interface SessionOptions {
  /** The manifest as read from the package, not yet checked. */
  manifest: unknown;
  /** The host's end of the channel to the connector. */
  transport: Transport;
  /** The connections the user has set up for this connector. */
  connections: HostConnection[];
  /** Receives each `host.log` entry from the connector. */
  onLog?: (entry: HostLogParams) => void;
  /** The deadline of `initialize`, `$/ping` and `shutdown`, in milliseconds (default 5000). */
  timeoutMs?: number;
}

export interface ChatOptions {
  /** Aborting it cancels the call: the host sends `$/cancelRequest`. */
  signal?: AbortSignal;
  /** Receives each `ai.delta` of this call, in order, before the result. */
  onDelta?: (delta: DeltaParams) => void;
}

export interface HostSession {
  readonly manifest: SynaplugManifest;
  /** The families the connector agreed to serve. */
  readonly families: InitializeResult['families'];
  ping(): Promise<void>;
  listModels(connectionId: string): Promise<ModelEntry[]>;
  chat(params: ChatParams, options?: ChatOptions): Promise<ChatResult>;
  /** Asks the connector to stop, then closes the channel. */
  shutdown(): Promise<void>;
}

/** `readManifest` refused the connector: the session was never opened. */
export class ManifestRefusedError extends Error {
  readonly refusal: ManifestRefusal;
  constructor(refusal: ManifestRefusal) {
    super(`manifest refused: ${refusal.reason}`);
    this.name = 'ManifestRefusedError';
    this.refusal = refusal;
  }
}

/** Reads a manifest file. What it holds is checked by `openSession`. */
export async function loadManifest(file: URL): Promise<unknown> {
  return JSON.parse(await readFile(file, 'utf-8'));
}

/** Judges the manifest, then opens a session with the connector at the other end of `transport`. */
export async function openSession(options: SessionOptions): Promise<HostSession> {
  // 1. Judge the manifest before anything is sent.
  const verdict = readManifest(options.manifest, EXAMPLE_HOST);
  if (!verdict.ok) throw new ManifestRefusedError(verdict.refusal);
  const { manifest } = verdict;
  const secretFields = new Set(
    manifest.connection.fields.filter((field) => field.type === 'secret').map((field) => field.id),
  );
  const timeoutMs = options.timeoutMs ?? 5_000;

  // 2. The host's side of the channel.
  const deltaListeners = new Map<RpcId, (delta: DeltaParams) => void>();
  const peer: RpcPeer = new RpcPeer({
    send: (message) => options.transport.send(message),
    // What this side may RECEIVE: the calls and notifications a connector sends.
    accepts: { requests: PLUGIN_REQUESTS, notifications: PLUGIN_NOTIFICATIONS },
    newAbortController: () => new AbortController(),
    // A message that breaks the protocol means the connector is faulty: stop it.
    onProtocolError: (detail) => stop(`connector fault: ${detail}`),
  });
  options.transport.onMessage((message) => peer.receive(message));
  options.transport.onClose(() => peer.close('channel closed'));

  function stop(reason: string): void {
    peer.close(reason);
    options.transport.close();
  }

  // 3. The services the host renders to the connector.
  peer.handle('host.secrets.get', ({ connectionId, field }) => {
    const connection = options.connections.find((candidate) => candidate.id === connectionId);
    // Only a secret field of one of this connector's connections.
    if (!connection || !secretFields.has(field))
      throw new RpcCallError({ code: RPC_ERRORS.HOST_REFUSED, message: 'secret refused' });
    return { value: connection.secrets[field] ?? null };
  });
  peer.on('host.log', (entry) => options.onLog?.(entry));
  // A delta belongs to the `ai.chat` call whose id it carries; a late one is dropped.
  peer.on('ai.delta', (delta) => deltaListeners.get(delta.id)?.(delta));

  // 4. Open the session.
  const connections: ConnectionView[] = options.connections.map((connection) => ({
    id: connection.id,
    name: connection.name,
    settings: connection.settings ?? {},
    // The names of the secrets the host holds, never their values.
    secretsSet: Object.keys(connection.secrets).filter((field) => secretFields.has(field)),
  }));
  let initialized: InitializeResult;
  try {
    initialized = await peer.request(
      'initialize',
      {
        protocol: SYNAPLUG_PROTOCOL,
        protocolVersion: SYNAPLUG_PROTOCOL_API,
        product: { id: EXAMPLE_HOST.id, api: EXAMPLE_HOST.api, version: '0.1.0' },
        locale: 'en',
        families: verdict.families.map(({ family }) => family),
        settings: {},
        connections,
      },
      AbortSignal.timeout(timeoutMs),
    );
  } catch (error) {
    stop('initialize failed');
    throw error;
  }
  if (!initialized.families.some(({ family, version }) => family === 'ai.chat' && version === 1)) {
    stop('ai.chat v1 not served');
    throw new Error('the connector does not serve ai.chat v1');
  }

  return {
    manifest,
    families: initialized.families,

    async ping() {
      await peer.request('$/ping', undefined, AbortSignal.timeout(timeoutMs));
    },

    async listModels(connectionId) {
      const { models } = await peer.request('ai.listModels', { connectionId });
      return models;
    },

    async chat(params, { signal, onDelta } = {}) {
      let callId: RpcId | undefined;
      try {
        return await peer.request('ai.chat', params, signal, (id) => {
          // Called before the request is sent, so no delta can arrive first.
          callId = id;
          if (onDelta) deltaListeners.set(id, onDelta);
        });
      } finally {
        if (callId !== undefined) deltaListeners.delete(callId);
      }
    },

    async shutdown() {
      try {
        await peer.request('shutdown', undefined, AbortSignal.timeout(timeoutMs));
      } finally {
        stop('session ended');
      }
    },
  };
}
