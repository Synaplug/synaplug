/**
 * `pnpm docs:api:check`: generates the API reference into a temporary
 * directory, with the options of `typedoc.json`, and fails when it differs from
 * the committed `docs/api/` (a page added, removed or changed). Run
 * `pnpm docs:api` to update the committed pages.
 */

import { spawnSync } from 'node:child_process';
import * as fs from 'node:fs';
import { createRequire } from 'node:module';
import * as os from 'node:os';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const committed = path.join(root, 'docs', 'api');

/** Every file under `dir`, as paths relative to it with `/` separators, sorted. */
function listFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) =>
      path.relative(dir, path.join(entry.parentPath, entry.name)).replaceAll('\\', '/'),
    )
    .sort();
}

/** The differences between the committed pages and a fresh generation, one line each. */
function compare(fresh: string): string[] {
  const before = listFiles(committed);
  const after = listFiles(fresh);
  const differences: string[] = [];
  for (const file of after) {
    if (!before.includes(file)) differences.push(`missing: docs/api/${file}`);
    else if (
      !fs.readFileSync(path.join(committed, file)).equals(fs.readFileSync(path.join(fresh, file)))
    )
      differences.push(`out of date: docs/api/${file}`);
  }
  for (const file of before) {
    if (!after.includes(file)) differences.push(`no longer generated: docs/api/${file}`);
  }
  return differences;
}

function main(): number {
  const require = createRequire(import.meta.url);
  const typedoc = path.join(
    path.dirname(require.resolve('typedoc/package.json')),
    'bin',
    'typedoc',
  );
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'synaplug-api-'));
  try {
    const fresh = path.join(scratch, 'api');
    const run = spawnSync(process.execPath, [typedoc, '--out', fresh, '--logLevel', 'Warn'], {
      cwd: root,
      stdio: 'inherit',
    });
    if (run.status !== 0) {
      console.error(`docs:api:check: TypeDoc failed (${run.status ?? run.signal}).`);
      return 1;
    }
    const differences = compare(fresh);
    if (differences.length > 0) {
      console.error(differences.join('\n'));
      console.error(`docs:api:check: ${differences.length} file(s) differ. Run \`pnpm docs:api\`.`);
      return 1;
    }
    console.log(`docs:api:check: docs/api/ is up to date (${listFiles(fresh).length} files).`);
    return 0;
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
}

process.exitCode = main();
