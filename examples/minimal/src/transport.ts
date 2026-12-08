/**
 * Two transports for the examples: an in-memory channel, and a channel built
 * on `MessageChannel` from `node:worker_threads`.
 *
 * `RpcPeer` from `@synaplug/protocol` never touches a channel itself: it hands
 * each outgoing message to a `send` function, and it is handed each incoming
 * message through `receive`. The connector and the host of this example only
 * see the `Transport` interface below, so the same session runs unchanged over
 * either channel.
 *
 * Neither channel is the transport of a real connector, which runs in its own
 * process: that one is described in `docs/spec/transport.md`.
 */

import { MessageChannel, type MessagePort } from 'node:worker_threads';

/** One end of a channel that carries protocol messages. */
export interface Transport {
  /** Sends one message to the other end. Throws once the channel is closed. */
  send(message: unknown): void;
  /** Sets the function that receives every message from the other end, in order. */
  onMessage(listener: (message: unknown) => void): void;
  /** Adds a function called once, when either end closes the channel. */
  onClose(listener: () => void): void;
  /** Closes the channel, for both ends. Closing twice does nothing. */
  close(): void;
}

/** The two ends of one channel: one for the host, one for the connector. */
export interface TransportPair {
  host: Transport;
  connector: Transport;
}

/**
 * A channel inside one thread. Each message is serialized to JSON text when
 * it is sent and parsed again when it is delivered, in a later microtask: the
 * receiver gets a copy, and a message that JSON cannot encode (a cycle, a
 * `bigint`) throws in `send`.
 */
export function createMemoryChannel(): TransportPair {
  let closed = false;
  const closeListeners: Array<() => void> = [];

  const close = () => {
    if (closed) return;
    closed = true;
    for (const listener of closeListeners.splice(0)) listener();
  };

  /** The receiving side of one direction: messages wait until a listener is set. */
  const inbox = () => {
    let listener: ((message: unknown) => void) | undefined;
    const waiting: string[] = [];
    const deliver = (text: string) => {
      if (closed) return;
      if (listener) listener(JSON.parse(text));
      else waiting.push(text);
    };
    return {
      push: (text: string) => queueMicrotask(() => deliver(text)),
      listen: (next: (message: unknown) => void) => {
        listener = next;
        for (const text of waiting.splice(0)) deliver(text);
      },
    };
  };

  const toHost = inbox();
  const toConnector = inbox();

  const end = (outbox: ReturnType<typeof inbox>, own: ReturnType<typeof inbox>): Transport => ({
    send(message) {
      if (closed) throw new Error('channel closed');
      outbox.push(JSON.stringify(message));
    },
    onMessage: (listener) => own.listen(listener),
    onClose(listener) {
      if (closed) queueMicrotask(listener);
      else closeListeners.push(listener);
    },
    close,
  });

  return { host: end(toConnector, toHost), connector: end(toHost, toConnector) };
}

/**
 * A channel made of the two ports of a `MessageChannel`. `postMessage` copies
 * each message with the structured clone algorithm, and the ports deliver
 * messages in order, asynchronously.
 */
export function createMessageChannelPair(): TransportPair {
  const { port1, port2 } = new MessageChannel();
  return { host: portTransport(port1), connector: portTransport(port2) };
}

/**
 * A transport over one `MessagePort`. The port may come from a
 * `MessageChannel` in the same thread, as in `createMessageChannelPair`, or be
 * the other end of a port handed to a worker thread.
 */
export function portTransport(port: MessagePort): Transport {
  let closed = false;
  port.once('close', () => {
    closed = true;
  });
  return {
    send(message) {
      if (closed) throw new Error('channel closed');
      port.postMessage(message);
    },
    // Listening for 'message' starts the port.
    onMessage: (listener) => port.on('message', listener),
    onClose(listener) {
      if (closed) queueMicrotask(listener);
      else port.once('close', listener);
    },
    close() {
      if (closed) return;
      closed = true;
      // Node.js emits 'close' on both ports.
      port.close();
    },
  };
}
