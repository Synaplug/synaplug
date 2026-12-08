/**
 * Runs one session between the example host and the example connector, and
 * prints what happens. `pnpm start` uses the in-memory channel;
 * `pnpm start --message-channel` uses a `MessageChannel`.
 */

import { startConnector } from './connector.ts';
import { loadManifest, openSession } from './host.ts';
import { createMemoryChannel, createMessageChannelPair } from './transport.ts';

const useMessageChannel = process.argv.includes('--message-channel');
const channel = useMessageChannel ? createMessageChannelPair() : createMemoryChannel();
console.log(`channel: ${useMessageChannel ? 'MessageChannel' : 'in memory'}`);

const connector = startConnector(channel.connector);
const session = await openSession({
  manifest: await loadManifest(new URL('./manifest.json', import.meta.url)),
  transport: channel.host,
  // A made-up key: the echo model checks that one is set, never what it is.
  connections: [{ id: 'main', name: 'Main', secrets: { apiKey: 'example-key' } }],
  onLog: (entry) => console.log(`host.log ${entry.level} ${entry.code}`),
});
console.log(`initialized: ${session.families.map((f) => `${f.family} v${f.version}`).join(', ')}`);

await session.ping();
const models = await session.listModels('main');
console.log(`models: ${models.map((model) => model.id).join(', ')}`);

const result = await session.chat(
  {
    connectionId: 'main',
    model: 'echo-1',
    request: {
      systemPrompt: 'Repeat the user.',
      messages: [{ role: 'user', content: [{ type: 'text', text: 'Hello from the host' }] }],
      stream: true,
    },
  },
  { onDelta: (delta) => console.log(`ai.delta ${JSON.stringify(delta.text)}`) },
);
console.log(`result: ${JSON.stringify(result.content)} (${result.finishReason})`);

await session.shutdown();
await connector.closed;
console.log('session closed');
