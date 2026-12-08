# Write a minimal connector

This guide builds a connector that serves the `ai.chat` family with one made-up model, `echo-1`.
The model answers with the text of the last user message. It is deterministic and calls no
provider, so the example runs offline.

The connector uses the protocol package alone: [`@synaplug/protocol`](../../packages/protocol)
and `zod`, its peer dependency. The full code is in
[`examples/minimal/src/connector.ts`](../../examples/minimal/src/connector.ts), and its manifest
in [`examples/minimal/src/manifest.json`](../../examples/minimal/src/manifest.json). The host it
talks to is the subject of [Write a minimal host](minimal-host.md).

In the example, the connector and its host run in the same process, linked by one of the two
channels of [`examples/minimal/src/transport.ts`](../../examples/minimal/src/transport.ts). A
real connector runs in its own process; its transport is described in
[Transport](../spec/transport.md).

## What the connector serves

| Message               | Direction         | In this example                                                      |
| --------------------- | ----------------- | -------------------------------------------------------------------- |
| `initialize`          | host to connector | Agrees to serve `ai.chat` v1.                                        |
| `$/ping`              | host to connector | Answers `{ "ok": true }`.                                            |
| `shutdown`            | host to connector | Answers `null`; the host then closes the channel.                    |
| `connections.changed` | host to connector | Keeps the new list of connections.                                   |
| `ai.listModels`       | host to connector | Returns `echo-1`.                                                    |
| `ai.chat`             | host to connector | Echoes the last user message, streamed with `ai.delta` if requested. |
| `$/cancelRequest`     | host to connector | Aborts the `ai.chat` call it names.                                  |
| `host.secrets.get`    | connector to host | Reads the connection's API key.                                      |
| `host.log`            | connector to host | Logs the start of each conversation.                                 |
| `ai.delta`            | connector to host | Carries each streamed chunk.                                         |

Every other host request (`ai.testConnection`, `ai.probeModel`, image generation, the
`design.mockup` family) gets a `METHOD_NOT_FOUND` error from the reference peer, because the
connector registers no handler for it.

## 1. The manifest

The manifest describes the connector to the host, before the connector runs. This one targets
the protocol range `^1.1.0`, declares the `ai.chat` family at version 1, one secret connection
field, and asks for no permission.

```json
{
  "format": "synaplug/1",
  "id": "acme.echo",
  "version": "0.1.0",
  "publisher": { "id": "acme", "name": "Acme" },
  "name": { "en": "Echo (example)" },
  "description": { "en": "A made-up model that answers with the user's own text." },
  "protocol": "^1.1.0",
  "entry": { "runtime": "node", "main": "dist/connector.js" },
  "capabilities": [{ "family": "ai.chat", "version": 1 }],
  "connection": {
    "multiple": true,
    "fields": [{ "id": "apiKey", "type": "secret", "required": true, "label": { "en": "API key" } }]
  },
  "permissions": { "network": [], "oauth": false, "storage": false },
  "files": [
    {
      "path": "dist/connector.js",
      "sha256": "0000000000000000000000000000000000000000000000000000000000000000",
      "size": 0
    }
  ]
}
```

The entry in `files` is a placeholder. `readManifest` checks the shape of each entry, and that
`entry.main` is listed, but it reads no file: the hashes are checked by whatever opens a
`.synaplug` package, which this example does not do. Every field is described in
[Connector manifest](../spec/manifest.md).

## 2. The peer

`RpcPeer` is the reference JSON-RPC peer of the package, the same on both sides. The connector
creates one, tells it which messages it may **receive** (the host's requests and notifications,
`CORE_REQUESTS` and `CORE_NOTIFICATIONS`), and plugs it into the channel:

```ts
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
```

From then on, the peer validates every incoming message against the package's schemas before a
handler sees it, and every result before it is sent. A handler therefore receives typed,
checked params, and an invalid message never reaches the connector's code. See
[Reference peer](../spec/reference-peer.md) for the exact rules.

## 3. `initialize`

The host's first request carries the protocol version, the host's identity, its locale, the
families it asks for and the connections the user has set up. The connector keeps the
connections and answers with the families it agrees to serve:

```ts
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
```

A connection, as the connector sees it, never holds a secret: `secretsSet` only names the secret
fields for which the host has a value. Which families a connector should return is not specified
by the protocol; this example returns `ai.chat` when it was asked for. See
[Lifecycle and base messages](../spec/lifecycle.md).

`sandbox.permission` reports what the process observes about itself. The test above is the one
that existing connectors use (see [Handshake](../spec/transport.md#handshake)); in the example,
which runs without `--permission`, it is `false`.

The host may later send `connections.changed` with a new list:

```ts
peer.on('connections.changed', (params) => {
  connections = params.connections;
});
```

## 4. `$/ping` and `shutdown`

Both take no params. `$/ping` proves the connector is alive; `shutdown` asks it to stop:

```ts
peer.handle('$/ping', () => ({ ok: true }));

// Nothing to release. The host closes the channel once it has the response.
peer.handle('shutdown', () => null);
```

The connector does not close the channel itself in `shutdown`: the reference peer sends no
response once it is closed. Here, the host closes the channel after the response, and the
connector's `closed` promise settles. What a real connector process does after `shutdown` is
described in [Transport](../spec/transport.md#shutdown).

## 5. `ai.listModels`

The model list describes each model's capabilities. The model's `id` carries no prefix: the host
adds its own.

```ts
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
```

`satisfies ModelEntry` checks the object against the type that the package infers from
`modelEntrySchema`, and keeps its literal values. The handler only checks that the connection
has an API key:

```ts
peer.handle('ai.listModels', async ({ connectionId }) => {
  await requireApiKey(connectionId);
  return { models: [ECHO_MODEL] };
});
```

Each capability is described in [Models](../spec/models.md).

## 6. `ai.chat` and its stream

`ai.chat` receives the connection, the model and the request. When `request.stream` is `true`,
the connector sends each chunk of the answer as an `ai.delta` notification, then returns the
result:

```ts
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
```

Points to note:

- The second argument of a handler holds the request's `id` and an `AbortSignal`. Each
  `ai.delta` carries that `id`, which is how the host ties it to the call.
- The deltas are sent while the request is being served, so they leave before the response.
- The result repeats the whole text already streamed, as the reference test of the package does.
  Whether a connector must do so is not specified (see
  [Streaming](../spec/ai-chat.md#streaming-aidelta)).
- `host.log` takes a level, a short code and optional fields. `peer.notify` does not validate
  outgoing notifications; the host does.
- `usage` is optional, and absent does not mean zero: a connector that does not know the token
  counts leaves it out.

The text of the last user message comes from a small helper:

```ts
function lastUserText(request: ChatRequest): string {
  const message = request.messages.filter((candidate) => candidate.role === 'user').at(-1);
  return (message?.content ?? [])
    .flatMap((block) => (block.type === 'text' ? [block.text] : []))
    .join('\n');
}
```

## 7. Cancellation

The host cancels a call with `$/cancelRequest`. The reference peer turns it into an abort of the
handler's `signal`; the connector only has to watch that signal:

- `sleep` from `node:timers/promises` takes the signal, and rejects as soon as it is aborted;
- `signal.throwIfAborted()` stops the handler between two steps.

When a handler throws after its signal was aborted, the peer answers `REQUEST_CANCELLED`
(`-32800`), whatever was thrown. On the host side, the call has already been rejected, and this
answer is ignored. See [Cancellation](../spec/reference-peer.md#cancellation).

The connector does **not** pass its signal on to its own calls to the host:

```ts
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
```

Aborting a `host.*` call would make the peer send `$/cancelRequest` to the host. Protocol 1.1
declares that notification from the host to the connector only, and a host set up with
`PLUGIN_NOTIFICATIONS` reports it as a protocol error (see
[Known limitations](../spec/reference-peer.md#known-limitations)). The handler checks its signal
again once the secret has arrived.

## 8. Errors

A provider failure is a `PROVIDER_ERROR` (`-32001`), whose `data` carries the failure class. The
peer sends an `RpcCallError` thrown by a handler unchanged:

```ts
function providerError(kind: ProviderErrorKind, message: string): RpcCallError {
  return new RpcCallError({ code: RPC_ERRORS.PROVIDER_ERROR, message, data: { kind } });
}
```

The example uses `AUTH_ERROR` when the connection has no API key, and `MODEL_NOT_FOUND` for an
unknown model. Any other error thrown by a handler becomes an `INTERNAL_ERROR`. The error codes
and classes are listed in [JSON-RPC envelope](../spec/json-rpc.md#error-codes) and
[The `ai.chat` family](../spec/ai-chat.md#errors).

## The tests

[`examples/minimal/test/session.test.ts`](../../examples/minimal/test/session.test.ts) runs this
connector against the example host, over each of the two channels: a complete session
(initialization, model list, streamed conversation, cancellation, shutdown), a cancellation in
the middle of a stream, a conversation without stream, provider errors and refused secrets.
[`examples/minimal/test/support/wire.ts`](../../examples/minimal/test/support/wire.ts) records
every message sent on the channel and checks it against the package's schemas: the envelope, the
direction of each method, its params, and each result against the request it answers.

## What this connector leaves out

- the other methods of `ai.chat` (`ai.testConnection`, `ai.probeModel`, `ai.generateImage`,
  `ai.editImage`) and the `design.mockup` family;
- `$/progress`, `host.secrets.set` and `host.oauth.authorize`;
- reasoning (`thinking` deltas), tools and images in the request;
- the process side: how a connector finds its channel, its environment and its exit, described in
  [Transport](../spec/transport.md);
- packaging and signing a `.synaplug` file.
