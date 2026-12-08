/**
 * `pnpm dco:check <base> <head>`: checks that every commit of `<base>..<head>`
 * carries a `Signed-off-by: Name <email>` line whose email address is that of
 * the commit's author or committer, as the Developer Certificate of Origin
 * requires (see CONTRIBUTING.md). The email addresses are compared without
 * regard to case. Merge commits are left out. It only reads the Git history.
 *
 *     node scripts/check-dco.ts origin/main HEAD
 *
 * It lists the commits with `git rev-list`, then reads the author, the
 * committer and the message of each commit with a separate `git log` call, so
 * that no content of a commit can be taken for a field boundary.
 *
 * With `-` as its only argument, it reads the commits from the standard input
 * instead, in the format this command prints:
 *
 *     git log --no-merges --reverse --format='%H%x1f%ae%x1f%ce%x1f%B%x1e' <base>..<head>
 *
 * A record of that input that does not have exactly four fields, or whose
 * first field is not a full commit hash, is a usage error.
 *
 * It exits with 0 when every commit is signed off, 1 when one is not, and 2 on
 * a usage or Git error.
 */

import { spawnSync } from 'node:child_process';
import * as fs from 'node:fs';

const SIGN_OFF = /^Signed-off-by:[ \t]*\S[^<>\n]*<([^<>@\s]+@[^<>\s]+)>[ \t]*$/gim;
const SHA = /^[0-9a-f]{40}(?:[0-9a-f]{24})?$/;

interface Commit {
  sha: string;
  authorEmail: string;
  committerEmail: string;
  message: string;
}

class UsageError extends Error {}

/** The first line of a commit message, its control characters shown as `?`. */
function subjectOf(commit: Commit): string {
  const subject = commit.message.split('\n', 1)[0].trim();
  // eslint-disable-next-line no-control-regex
  return subject.replace(/[\x00-\x1f\x7f]/g, '?');
}

/** The email addresses of the `Signed-off-by` lines of a message, in lower case. */
function signOffEmails(message: string): string[] {
  return [...message.matchAll(SIGN_OFF)].map((match) => match[1].toLowerCase());
}

function isSignedOff(commit: Commit): boolean {
  const identities = [commit.authorEmail, commit.committerEmail]
    .map((email) => email.trim().toLowerCase())
    .filter((email) => email !== '');
  return signOffEmails(commit.message).some((email) => identities.includes(email));
}

function parse(log: string): Commit[] {
  return log
    .split('\x1e')
    .map((record) => record.replace(/^\n+/, ''))
    .filter((record) => record.trim() !== '')
    .map((record) => {
      const fields = record.split('\x1f');
      if (fields.length !== 4)
        throw new UsageError(`a record of the input has ${fields.length} fields, not 4.`);
      const [sha, authorEmail, committerEmail, message] = fields;
      if (!SHA.test(sha)) throw new UsageError(`"${sha.slice(0, 80)}" is not a commit hash.`);
      return { sha, authorEmail, committerEmail, message };
    });
}

function git(args: string[]): string {
  const result = spawnSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (result.error !== undefined || result.status !== 0) {
    throw new UsageError(`git ${args[0]} failed: ${result.error?.message ?? result.stderr.trim()}`);
  }
  return result.stdout;
}

function readCommits(base: string, head: string): Commit[] {
  for (const ref of [base, head]) {
    if (ref === '' || ref.startsWith('-') || /\s|\.\./.test(ref))
      throw new UsageError(`invalid revision "${ref}".`);
  }
  const shas = git(['rev-list', '--no-merges', '--reverse', `${base}..${head}`, '--'])
    .split('\n')
    .filter((line) => line !== '');
  return shas.map((sha) => {
    if (!SHA.test(sha)) throw new UsageError(`git rev-list printed "${sha}".`);
    const field = (format: string) => git(['log', '-1', `--format=${format}`, sha, '--']);
    return {
      sha,
      authorEmail: field('%ae').replace(/\n$/, ''),
      committerEmail: field('%ce').replace(/\n$/, ''),
      message: field('%B'),
    };
  });
}

function main(): number {
  const args = process.argv.slice(2);
  let commits: Commit[];
  try {
    if (args.length === 1 && args[0] === '-') commits = parse(fs.readFileSync(0, 'utf8'));
    else if (args.length === 2) commits = readCommits(args[0], args[1]);
    else {
      console.error(
        'Usage: node scripts/check-dco.ts <base> <head>  (or `-` to read git log output)',
      );
      return 2;
    }
  } catch (error) {
    if (error instanceof UsageError) {
      console.error(`dco:check: ${error.message}`);
      return 2;
    }
    throw error;
  }

  const unsigned = commits.filter((commit) => !isSignedOff(commit));
  for (const commit of commits) {
    const mark = unsigned.includes(commit)
      ? `no Signed-off-by line for its author <${commit.authorEmail}> or committer <${commit.committerEmail}>`
      : 'signed off';
    console.log(`  ${commit.sha.slice(0, 12)} ${mark}: ${subjectOf(commit)}`);
  }
  if (unsigned.length > 0) {
    console.error(
      `dco:check: ${unsigned.length} of ${commits.length} commit(s) have no \`Signed-off-by: Name <email>\` line ` +
        'with the email address of their author or committer.',
    );
    console.error(
      'Sign them with `git rebase --signoff <base>`, then force-push the branch. See CONTRIBUTING.md.',
    );
    return 1;
  }
  console.log(`dco:check: ${commits.length} commit(s), all signed off.`);
  return 0;
}

process.exitCode = main();
