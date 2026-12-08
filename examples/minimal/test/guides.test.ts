import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * The guides in `docs/guides/` quote this example. Every `ts` or `json`
 * excerpt they hold must appear verbatim in one of the example's files, up
 * to the indentation of the whole excerpt, and every relative link must lead
 * to a file of the repository.
 */

const EXAMPLE = path.resolve(import.meta.dirname, '..');
const GUIDES = path.resolve(EXAMPLE, '../../docs/guides');

const sources = ['src', 'test'].flatMap((dir) =>
  fs
    .readdirSync(path.join(EXAMPLE, dir), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.(ts|json)$/.test(entry.name))
    .map((entry) => fs.readFileSync(path.join(entry.parentPath, entry.name), 'utf-8')),
);

/** The excerpt with `width` spaces added in front of each non-empty line. */
const indented = (excerpt: string, width: number): string =>
  excerpt.replace(/^(?=.)/gm, ' '.repeat(width));

const quoted = (excerpt: string): boolean =>
  sources.some((source) =>
    [0, 2, 4, 6, 8].some((width) => source.includes(indented(excerpt, width))),
  );

const guides = fs
  .readdirSync(GUIDES)
  .filter((name) => name.endsWith('.md'))
  .sort();

describe.each(guides)('docs/guides/%s', (name) => {
  const text = fs.readFileSync(path.join(GUIDES, name), 'utf-8');

  it('quotes the example verbatim', () => {
    const excerpts = [...text.matchAll(/^```(?:ts|json)\n([\s\S]*?)^```$/gm)].map(
      (match) => match[1],
    );
    for (const excerpt of excerpts) {
      expect(quoted(excerpt), `not found in examples/minimal:\n${excerpt}`).toBe(true);
    }
  });

  it('links to files that exist', () => {
    for (const [, target] of text.matchAll(/\]\(((?:\.\.?\/|[\w-]+\.md)[^)#\s]*)(?:#[^)]*)?\)/g)) {
      expect(fs.existsSync(path.resolve(GUIDES, target)), target).toBe(true);
    }
  });
});
