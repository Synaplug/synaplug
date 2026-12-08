/**
 * `pnpm schemas:check`: generates the JSON Schema files from the built package
 * (`packages/protocol/dist/`), with the generator of
 * `packages/protocol/scripts/build-schemas.ts`, and fails when they differ from
 * the committed files of `packages/protocol/schemas/` (a file added, removed or
 * changed). It writes nothing. Run `pnpm --filter @synaplug/protocol schemas`
 * to update the committed files.
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  buildSchemaFiles,
  type SchemaSources,
} from '../packages/protocol/scripts/build-schemas.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const packageDir = path.join(root, 'packages', 'protocol');
const schemasDir = path.join(packageDir, 'schemas');

async function main(): Promise<number> {
  const dist = (entry: string) => path.join(packageDir, 'dist', entry);
  for (const entry of ['index.js', 'feed/index.js']) {
    if (!fs.existsSync(dist(entry))) {
      console.error(
        `schemas:check: ${path.relative(root, dist(entry))} is missing: run \`pnpm build\` first.`,
      );
      return 1;
    }
  }
  const sources: SchemaSources = {
    main: (await import(pathToFileURL(dist('index.js')).href)) as SchemaSources['main'],
    feed: (await import(pathToFileURL(dist('feed/index.js')).href)) as SchemaSources['feed'],
  };
  const expected = buildSchemaFiles(sources);
  const committed = fs.existsSync(schemasDir)
    ? fs.readdirSync(schemasDir).filter((name) => name.endsWith('.schema.json'))
    : [];

  const differences: string[] = [];
  for (const [name, content] of Object.entries(expected)) {
    const file = path.join(schemasDir, name);
    if (!committed.includes(name)) differences.push(`missing: packages/protocol/schemas/${name}`);
    else if (fs.readFileSync(file, 'utf8') !== content)
      differences.push(`out of date: packages/protocol/schemas/${name}`);
  }
  for (const name of committed) {
    if (!(name in expected))
      differences.push(`no longer generated: packages/protocol/schemas/${name}`);
  }

  if (differences.length > 0) {
    console.error(differences.join('\n'));
    console.error(
      `schemas:check: ${differences.length} file(s) differ. Run \`pnpm --filter @synaplug/protocol schemas\`.`,
    );
    return 1;
  }
  console.log(
    `schemas:check: packages/protocol/schemas/ is up to date (${committed.length} files).`,
  );
  return 0;
}

process.exitCode = await main();
