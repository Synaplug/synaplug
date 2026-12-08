/**
 * JSON Schema files for implementations in other languages, generated from the
 * zod schemas with the serialization of the freeze test (`z.toJSONSchema`,
 * `unrepresentable: 'any'`, `io: 'input'`, draft 2020-12):
 *
 * - `protocol-v<major>.<minor>.schema.json`: every method and notification of
 *   the protocol (params and result), the JSON-RPC envelope and the error codes;
 * - `manifest-v<n>.schema.json`: the connector manifest (`synaplug/<n>`);
 * - `catalog-v<n>.schema.json`: the update feed format (`catalog.json`).
 *
 * `pnpm schemas` builds the package and runs this file against `dist/`, which
 * rewrites `schemas/`. `test/schemas.test.ts` calls `buildSchemaFiles` on
 * `src/` and fails when the committed files are out of date.
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { z } from 'zod';
import type * as Feed from '../src/feed/index.js';
import type * as Main from '../src/index.js';

/** The two entry points of the package, from `src/` (tests) or `dist/` (this script). */
export interface SchemaSources {
  main: typeof Main;
  feed: typeof Feed;
}

const DRAFT = 'https://json-schema.org/draft/2020-12/schema';

/** Keywords whose meaning depends on the document they sit in: never embedded as is. */
const DOCUMENT_KEYWORDS = /"\$(?:id|ref|defs|anchor|dynamicRef|dynamicAnchor)"/;

type JsonObject = Record<string, unknown>;

/** The freeze test serialization, without its `$schema` (set once per file). */
function serialize(schema: z.ZodType, at: string): JsonObject {
  const { $schema, ...rest } = z.toJSONSchema(schema, {
    unrepresentable: 'any',
    io: 'input',
  }) as JsonObject;
  if ($schema !== DRAFT) throw new Error(`${at}: unexpected $schema ${String($schema)}`);
  if (DOCUMENT_KEYWORDS.test(JSON.stringify(rest))) {
    throw new Error(`${at}: the schema uses $id, $ref or $defs and cannot be embedded as is`);
  }
  if ('title' in rest || 'description' in rest)
    throw new Error(`${at}: title or description already set`);
  return rest;
}

function file(head: { title: string; description: string }, body: JsonObject): string {
  return `${JSON.stringify({ $schema: DRAFT, ...head, ...body }, null, 2)}\n`;
}

const GENERATED =
  'Generated from the zod schemas of @synaplug/protocol by scripts/build-schemas.ts: do not edit. ' +
  'The zod schemas remain the reference: their refinements are not expressible here.';

/** File name → content, in a stable order. */
export function buildSchemaFiles({ main, feed }: SchemaSources): Record<string, string> {
  const [major, minor] = main.SYNAPLUG_PROTOCOL_API.split('.');
  const manifestVersion = main.MANIFEST_FORMAT.split('/')[1];

  const defs: JsonObject = {
    'methods.hostRequests': {
      description: 'Requests from the host to the connector (with a response).',
      enum: [...main.CORE_REQUESTS],
    },
    'methods.hostNotifications': {
      description: 'Notifications from the host to the connector (no response).',
      enum: [...main.CORE_NOTIFICATIONS],
    },
    'methods.connectorRequests': {
      description: 'Requests from the connector to the host (with a response).',
      enum: [...main.PLUGIN_REQUESTS],
    },
    'methods.connectorNotifications': {
      description: 'Notifications from the connector to the host (no response).',
      enum: [...main.PLUGIN_NOTIFICATIONS],
    },
    'jsonrpc.request': serialize(main.rpcRequestSchema, 'jsonrpc.request'),
    'jsonrpc.notification': serialize(main.rpcNotificationSchema, 'jsonrpc.notification'),
    'jsonrpc.success': serialize(main.rpcSuccessSchema, 'jsonrpc.success'),
    'jsonrpc.failure': serialize(main.rpcFailureSchema, 'jsonrpc.failure'),
    'jsonrpc.errorCode': {
      description:
        'The error codes the protocol defines (JSON-RPC 2.0 and its own); any integer is valid on the wire.',
      oneOf: Object.entries(main.RPC_ERRORS).map(([name, code]) => ({ title: name, const: code })),
    },
    providerErrorData: serialize(main.providerErrorDataSchema, 'providerErrorData'),
  };
  for (const [method, pair] of Object.entries(main.REQUEST_SCHEMAS)) {
    defs[`${method}.params`] = serialize(pair.params, `${method}.params`);
    defs[`${method}.result`] = serialize(pair.result, `${method}.result`);
  }
  for (const [method, params] of Object.entries(main.NOTIFICATION_SCHEMAS)) {
    defs[`${method}.params`] = serialize(params, `${method}.params`);
  }

  const protocol = file(
    {
      title: `Synaplug protocol ${major}.${minor}`,
      description:
        `The messages of Synaplug protocol ${main.SYNAPLUG_PROTOCOL} (API ${main.SYNAPLUG_PROTOCOL_API}), ` +
        `exchanged as JSON-RPC ${main.JSON_RPC_VERSION} between a host and a connector. ` +
        'Under $defs: `<method>.params` and `<method>.result` for every request, `<method>.params` for ' +
        'every notification (a `/` in a method name is written `~1` in a JSON Pointer), the method lists ' +
        'by direction (`methods.*`), the envelope (`jsonrpc.*`), the error codes and the `data` of a ' +
        'PROVIDER_ERROR (`providerErrorData`). An empty schema `{}` stands for a value JSON Schema cannot ' +
        `describe: bytes carried as a Uint8Array, or params that must be omitted. ${GENERATED}`,
    },
    { $defs: defs },
  );

  const manifest = file(
    {
      title: `Synaplug connector manifest (${main.MANIFEST_FORMAT})`,
      description:
        'The manifest of a Synaplug connector package, read strictly. `entry.main` and `files[].path` are ' +
        'plain relative paths (no leading `/`, no backslash, no `.`, `..` or empty segment, NFC); paths in ' +
        '`permissions.files` are absolute or under `~/`, never the root nor `~` alone. ' +
        GENERATED,
    },
    serialize(main.manifestSchema, 'manifest'),
  );

  const catalog = file(
    {
      title: `Synaplug update feed (catalog.json, format ${feed.CATALOG_FORMAT})`,
      description:
        'A signed index of connector versions: the official catalog, or the feed a third-party manifest ' +
        'declares in `updates`. `publishedAt` and `expiresAt` are UTC instants (`YYYY-MM-DDTHH:MM:SS[.mmm]Z`), ' +
        '`expiresAt` is later than `publishedAt`, ids and versions are unique, and every `url` is an absolute ' +
        `https URL (http on the loopback interface only in test setups). ${GENERATED}`,
    },
    serialize(feed.catalogSchema, 'catalog'),
  );

  return {
    [`catalog-v${feed.CATALOG_FORMAT}.schema.json`]: catalog,
    [`manifest-v${manifestVersion}.schema.json`]: manifest,
    [`protocol-v${major}.${minor}.schema.json`]: protocol,
  };
}

const PACKAGE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

if (
  process.argv[1] !== undefined &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const dist = (entry: string) => pathToFileURL(path.join(PACKAGE_DIR, 'dist', entry)).href;
  const main = (await import(dist('index.js'))) as typeof Main;
  const feed = (await import(dist('feed/index.js'))) as typeof Feed;
  const files = buildSchemaFiles({ main, feed });
  const dir = path.join(PACKAGE_DIR, 'schemas');
  fs.mkdirSync(dir, { recursive: true });
  for (const name of fs.readdirSync(dir)) {
    if (name.endsWith('.schema.json') && !(name in files)) fs.rmSync(path.join(dir, name));
  }
  for (const [name, content] of Object.entries(files))
    fs.writeFileSync(path.join(dir, name), content);
  console.log(`schemas/: ${Object.keys(files).join(', ')}`);
}
