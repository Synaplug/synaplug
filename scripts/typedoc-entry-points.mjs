// @ts-check
/**
 * TypeDoc plugin for the API reference (`docs/api/`). It names each module
 * after the import specifier of its entry point, and uses the leading doc
 * comment of the entry file as the module summary. The entry files carry no
 * `@module` tag, so TypeDoc would otherwise name the modules after their file
 * names (`index`, `feed`) and show no summary.
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Comment, Converter, ReflectionKind } from 'typedoc';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** TypeDoc's default module name → import specifier and entry file. */
const ENTRY_POINTS = new Map([
  ['index', { name: '@synaplug/protocol', file: 'packages/protocol/src/index.ts' }],
  ['feed', { name: '@synaplug/protocol/feed', file: 'packages/protocol/src/feed/index.ts' }],
]);

/**
 * The text of the first `/** … *\/` block of a file, without its comment markers.
 * @param {string} file
 */
function leadingDocComment(file) {
  const source = fs.readFileSync(path.join(root, file), 'utf8');
  const match = /^\s*\/\*\*([\s\S]*?)\*\//.exec(source);
  if (match === null) throw new Error(`${file}: no leading doc comment`);
  return match[1]
    .split('\n')
    .map((line) => line.replace(/^\s*\* ?/, ''))
    .join('\n')
    .trim();
}

/** @param {import('typedoc').Application} app */
export function load(app) {
  app.converter.on(Converter.EVENT_RESOLVE_BEGIN, (context) => {
    for (const module of context.project.getChildrenByKind(ReflectionKind.Module)) {
      const entry = ENTRY_POINTS.get(module.name);
      if (entry === undefined) throw new Error(`unexpected module: ${module.name}`);
      module.name = entry.name;
      module.comment ??= new Comment([{ kind: 'text', text: leadingDocComment(entry.file) }]);
    }
  });
}
