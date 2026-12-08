/**
 * The permissions of a connector (protocol 1.1): ONE declarative schema for
 * every Synaplug host, enforced as far as the host can, never silently
 * ignored (the host shows everything, then refuses or asks for consent).
 *
 * - `network`: origins, plus `loopback` (the local machine); shown, not
 *   filtered in v1 (Node 24 does not filter the network);
 * - `files`: absolute paths or paths under `~/`, read or read-write; resolved
 *   by the host to real paths and passed as `--allow-fs-read` /
 *   `--allow-fs-write`; never the root, nor `~` alone, nor the data of the
 *   host or of other connectors;
 * - `processes`: executable names or paths, SHOWN; passed as
 *   `--allow-child-process`, which is all or nothing (Node does not filter per
 *   program): the connector then leaves the sandbox. A system tool has no
 *   permission of its own: running one is a `processes` permission;
 * - `env`: names of variables kept in the otherwise emptied environment;
 * - `oauth`: reserved for a later version; `storage`: informational only.
 *
 * The level is COMPUTED (`permissionLevelOf`), never declared: "isolated" (no
 * file and no process permission; `network`, `env`, `oauth` and `storage` do
 * not change the level), "files" (at least one file permission) or
 * "unsandboxed" (at least one process permission). The user's consent is
 * requested as soon as a file, process or environment permission is declared
 * (`consentScopeOf`, `needsConsent`), and requested again when the declared
 * scope grows (`consentCovers`).
 *
 * Pure module: depends only on `zod` and its sibling files.
 */

import { z } from 'zod';

/**
 * The value `'loopback'` of a `network` permission: it stands for the local
 * machine. How a host displays or matches it is not specified.
 */
export const LOOPBACK_PERMISSION = 'loopback' as const;

/**
 * The access levels of a file permission: `read`, or `read-write`. The host is
 * expected to pass a `read` path as `--allow-fs-read` and a `read-write` path
 * as `--allow-fs-write`.
 */
export const FILE_ACCESS = ['read', 'read-write'] as const;
/** One access level of {@link FILE_ACCESS}: `'read'` or `'read-write'`. */
export type FileAccess = (typeof FILE_ACCESS)[number];

/**
 * The computed permission levels, from the most to the least confined:
 * - `isolated`: no file and no process declared (network, `oauth`, `storage`
 *   and `env` do not change the level);
 * - `files`: at least one file, no process;
 * - `unsandboxed`: at least one process; `--allow-child-process` allows every
 *   program, so the connector leaves the sandbox.
 *
 * The level is never declared: {@link permissionLevelOf} computes it.
 */
export const PERMISSION_LEVELS = ['isolated', 'files', 'unsandboxed'] as const;
/** One level of {@link PERMISSION_LEVELS}: `'isolated'`, `'files'` or `'unsandboxed'`. */
export type PermissionLevel = (typeof PERMISSION_LEVELS)[number];

/**
 * The bounds of the `permissions` block. The bounds of `network` (at most 64
 * items of at most 256 characters) are written in {@link permissionsSchema}
 * and are not part of this object.
 */
export const PERMISSION_LIMITS = {
  /** At most 32 items in `files`. */
  files: 32,
  /** At most 32 items in `processes`. */
  processes: 32,
  /** At most 32 items in `env`. */
  env: 32,
  /**
   * At most 1,024 characters (Unicode code points) in a `files[].path` and in
   * a `processes` item.
   */
  pathChars: 1_024,
} as const;

/**
 * The shape of a declared path, before any resolution: absolute (`/…`,
 * `C:\…`) or under the user's home folder (`~/…`); never relative, never
 * `..`, never the root nor `~` alone. The areas of the host and of other
 * connectors are checked by the host when it resolves the path.
 *
 * The reasons {@link declaredPathRefusal} returns:
 * - `relative`: neither `/…`, nor a drive path (a letter, `:`, then a
 *   backslash or `/`), nor `~` or `~/…` (so `Documents` and `~user/x` are
 *   refused);
 * - `parent_segment`: a segment is `..` or `.`;
 * - `root`: an absolute or drive path with no segment (`/`, `C:/`);
 * - `home_root`: a home path with no segment (`~`, `~/`);
 * - `metachar`: the path contains a character of {@link hasPathMetacharacter}.
 */
export type DeclaredPathRefusal = 'relative' | 'parent_segment' | 'root' | 'home_root' | 'metachar';

/**
 * The characters a path passed as `--allow-fs-*` never contains: `*` and `?`
 * (wildcards), `,` (list separator) — they would widen access beyond the path
 * shown —, the double quote, and control characters.
 *
 * The control characters are those below U+0020, and U+007F. C1 control
 * characters (U+0080 to U+009F) and spaces are not refused.
 *
 * @param value - The declared path (or any string) to inspect.
 * @returns `true` if `value` contains `*`, `?`, `,`, `"`, a character below
 *   U+0020 or U+007F; `false` otherwise.
 */
export function hasPathMetacharacter(value: string): boolean {
  for (const char of value) {
    const code = char.codePointAt(0) ?? 0;
    if (
      code < 0x20 ||
      code === 0x7f ||
      char === '*' ||
      char === '?' ||
      char === ',' ||
      char === '"'
    )
      return true;
  }
  return false;
}

/**
 * Judges the shape of a declared path, before any resolution. The checks run
 * in this order, and the first that fails gives the refusal:
 * 1. `metachar`: {@link hasPathMetacharacter} is true;
 * 2. `relative`: the path does not start with `/`, is not a drive path (a
 *    letter, `:`, then a backslash or `/`), and is neither `~` nor starts
 *    with `~/`;
 * 3. `parent_segment`: after removing the leading `~` (home paths) or the
 *    drive letter and `:` (drive paths), a segment split on `/` or on a
 *    backslash is `..` or `.`; empty segments are ignored;
 * 4. `root` (absolute or drive path) or `home_root` (home path): no segment is
 *    left.
 *
 * The areas of the host and of other connectors are not checked here: the
 * host checks them when it resolves the path. Empty segments (`/a//b`) and a
 * trailing separator are accepted.
 *
 * @param value - The path as declared in the manifest.
 * @returns `null` if the path is accepted, otherwise the
 *   {@link DeclaredPathRefusal} of the first failed check.
 */
export function declaredPathRefusal(value: string): DeclaredPathRefusal | null {
  if (hasPathMetacharacter(value)) return 'metachar';
  const windows = /^[A-Za-z]:[\\/]/.test(value);
  const home = value === '~' || value.startsWith('~/');
  if (!value.startsWith('/') && !windows && !home) return 'relative';
  const body = home ? value.slice(1) : windows ? value.slice(2) : value;
  const segments = body.split(/[\\/]+/).filter((segment) => segment.length > 0);
  if (segments.some((segment) => segment === '..' || segment === '.')) return 'parent_segment';
  if (segments.length === 0) return home ? 'home_root' : 'root';
  return null;
}

/**
 * The variables a connector may never request: those the host sets or that
 * would change the sandbox (`reserved`), and those whose name suggests a
 * secret (`secret_like`: key, token, password…); a connector receives its
 * secrets through `host.secrets`, never through the machine's environment.
 *
 * The name is compared in uppercase, in this order:
 * 1. `reserved`: it starts with `NODE_`, `ELECTRON_`, `SYNAPLUG_`, `LD_` or
 *    `DYLD_`, or is `HTTPS_PROXY`, `HTTP_PROXY` or `NO_PROXY`;
 * 2. `secret_like`: it contains `KEY`, `TOKEN`, `SECRET`, `PASSWORD`,
 *    `PASSWD`, `CREDENTIAL` or `AUTH` anywhere (a substring test, so `AUTHOR`
 *    and `KEYBOARD_LAYOUT` are refused too).
 *
 * The syntax of the name (`^[A-Za-z_][A-Za-z0-9_]{0,127}$`) is checked by
 * {@link permissionsSchema}, not here.
 *
 * @param name - The name of an environment variable.
 * @returns `'reserved'` or `'secret_like'` if the name is refused, `null` if
 *   the connector may keep it.
 */
export function envNameRefusal(name: string): 'reserved' | 'secret_like' | null {
  const upper = name.toUpperCase();
  if (/^(NODE_|ELECTRON_|SYNAPLUG_|LD_|DYLD_)/.test(upper)) return 'reserved';
  if (['HTTPS_PROXY', 'HTTP_PROXY', 'NO_PROXY'].includes(upper)) return 'reserved';
  if (/(KEY|TOKEN|SECRET|PASSWORD|PASSWD|CREDENTIAL|AUTH)/.test(upper)) return 'secret_like';
  return null;
}

/**
 * One item of `permissions.files` (strict: an unknown field makes the
 * manifest invalid).
 *
 * A refused path gives this issue message:
 * `path refused: must be absolute or under ~/, without .., and neither the root nor ~ alone`.
 */
export const filePermissionSchema = z.strictObject({
  /**
   * The declared path: 1 to 1,024 characters (`PERMISSION_LIMITS.pathChars`,
   * Unicode code points), and {@link declaredPathRefusal} must return `null`.
   * The host resolves it to a real path; this package does not.
   */
  path: z
    .string()
    .min(1)
    .max(PERMISSION_LIMITS.pathChars)
    .refine((value) => declaredPathRefusal(value) === null, {
      message:
        'path refused: must be absolute or under ~/, without .., and neither the root nor ~ alone',
    }),
  /** The access requested: `read` or `read-write` ({@link FILE_ACCESS}). */
  access: z.enum(FILE_ACCESS),
});
/** Inferred type of {@link filePermissionSchema}. */
export type FilePermission = z.infer<typeof filePermissionSchema>;

const executable = z
  .string()
  .min(1)
  .max(PERMISSION_LIMITS.pathChars)
  .refine(
    (value) => /^[A-Za-z0-9._+-]{1,128}$/.test(value) || declaredPathRefusal(value) === null,
    {
      message: 'expected an executable name or absolute path',
    },
  );

const envName = z
  .string()
  .regex(/^[A-Za-z_][A-Za-z0-9_]{0,127}$/)
  .refine((value) => envNameRefusal(value) === null, {
    message: 'variable reserved for the host, or named like a secret',
  });

/**
 * The manifest's `permissions` block (strict: an unknown permission makes the
 * manifest invalid).
 * `network`, `oauth` and `storage` are required; `files`, `processes` and
 * `env` are protocol 1.1 additions and optional. The schema defines no
 * default value.
 */
export const permissionsSchema = z.strictObject({
  /**
   * The origins the connector talks to, plus {@link LOOPBACK_PERMISSION} for
   * the local machine: at most 64 items, each at most 256 characters (Unicode
   * code points). The syntax of an origin is not specified; any string is
   * accepted, an empty one included. Shown to the user, not filtered in this
   * version, and never part of the consent scope.
   */
  network: z.array(z.string().max(256)).max(64),
  /**
   * Reserved for a later version of the protocol. What a host does when it is
   * `true` is not specified.
   */
  oauth: z.boolean(),
  /** Informational only since protocol 1.1: the connector is always given its own data folder. */
  storage: z.boolean(),
  /**
   * The file system paths the connector reads or writes: at most 32 items
   * (`PERMISSION_LIMITS.files`), each a {@link filePermissionSchema}. Any item
   * raises the level to `files` and requires the user's consent.
   */
  files: z.array(filePermissionSchema).max(PERMISSION_LIMITS.files).optional(),
  /**
   * The programs the connector may start: at most 32 items
   * (`PERMISSION_LIMITS.processes`), each 1 to 1,024 characters
   * (`PERMISSION_LIMITS.pathChars`, Unicode code points) and either an
   * executable name matching `^[A-Za-z0-9._+-]{1,128}$` or a path accepted by
   * {@link declaredPathRefusal}; otherwise the issue message is
   * `expected an executable name or absolute path`. Shown to the user; the
   * host passes `--allow-child-process`, which allows every program, so any
   * item raises the level to `unsandboxed` and requires the user's consent.
   * The name pattern also accepts `.` and `..`.
   */
  processes: z.array(executable).max(PERMISSION_LIMITS.processes).optional(),
  /**
   * The names of the variables kept in the connector's otherwise emptied
   * environment: at most 32 items (`PERMISSION_LIMITS.env`), each matching
   * `^[A-Za-z_][A-Za-z0-9_]{0,127}$` and accepted by {@link envNameRefusal};
   * otherwise the issue message is
   * `variable reserved for the host, or named like a secret`. Any item
   * requires the user's consent (it may carry a secret from the machine) but
   * does not change the level.
   */
  env: z.array(envName).max(PERMISSION_LIMITS.env).optional(),
});
/** Inferred type of {@link permissionsSchema}. */
export type PluginPermissions = z.infer<typeof permissionsSchema>;

/**
 * The computed level of a connector: "isolated", "files", "unsandboxed".
 *
 * @param permissions - A parsed `permissions` block.
 * @returns `'unsandboxed'` when `processes` has at least one item, otherwise
 *   `'files'` when `files` has at least one item, otherwise `'isolated'`.
 *   `network`, `oauth`, `storage` and `env` do not change the level.
 */
export function permissionLevelOf(permissions: PluginPermissions): PermissionLevel {
  if ((permissions.processes ?? []).length > 0) return 'unsandboxed';
  if ((permissions.files ?? []).length > 0) return 'files';
  return 'isolated';
}

/**
 * What the user's consent covers, in a canonical form (sorted, without duplicates).
 * `network`, `oauth` and `storage` are not part of it. Built by
 * {@link consentScopeOf}.
 */
export interface ConsentScope {
  /**
   * One item per distinct `path` string, with the wider access when a path is
   * declared twice (`read-write` over `read`), sorted by `path` in UTF-16 code
   * unit order.
   */
  files: FilePermission[];
  /** The declared processes, without duplicates, sorted in UTF-16 code unit order. */
  processes: string[];
  /** The declared environment variable names, without duplicates, sorted in UTF-16 code unit order. */
  env: string[];
}

/**
 * Builds the canonical consent scope of a `permissions` block: two `files`
 * items with the same `path` string become one and the wider access wins
 * (`read-write` over `read`); `processes` and `env` lose their duplicates;
 * every list is sorted in UTF-16 code unit order (`/Z` before `/a`). Paths
 * are compared as exact strings, with no normalization.
 *
 * @param permissions - A parsed `permissions` block.
 * @returns The {@link ConsentScope} of the block; `network`, `oauth` and
 *   `storage` are left out.
 */
export function consentScopeOf(permissions: PluginPermissions): ConsentScope {
  const byPath = new Map<string, FileAccess>();
  for (const file of permissions.files ?? []) {
    if (byPath.get(file.path) !== 'read-write') byPath.set(file.path, file.access);
  }
  return {
    files: [...byPath]
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([path, access]) => ({ path, access })),
    processes: [...new Set(permissions.processes ?? [])].sort(),
    env: [...new Set(permissions.env ?? [])].sort(),
  };
}

/**
 * Tells whether a consent scope is empty.
 *
 * @param scope - A consent scope.
 * @returns `true` when `files`, `processes` and `env` are all empty.
 */
export function isEmptyScope(scope: ConsentScope): boolean {
  return scope.files.length === 0 && scope.processes.length === 0 && scope.env.length === 0;
}

/**
 * Consent is required from the "files" level up; a kept environment variable
 * also requires it (it may carry a secret from the machine).
 *
 * @param permissions - A parsed `permissions` block.
 * @returns `true` as soon as the block declares a file, a process or an
 *   environment variable (its {@link consentScopeOf} scope is not empty);
 *   `false` for a block with only `network`, `oauth` and `storage`, whatever
 *   their values.
 */
export function needsConsent(permissions: PluginPermissions): boolean {
  return !isEmptyScope(consentScopeOf(permissions));
}

/**
 * True if the consent given covers everything declared: nothing new, no widened access.
 *
 * A new permission or a widened access requires consent again; a narrower
 * declaration (`read` where `read-write` was granted, or fewer items) does
 * not. Paths are compared as exact strings, with no normalization and no
 * containment: a grant for `~/a` covers neither `~/a/b` nor `~/a/`.
 *
 * @param granted - The scope the user consented to, or `null` when no consent
 *   was given.
 * @param declared - The scope of the declaration to check, for example that
 *   of an updated version of the connector.
 * @returns In this order: `true` when `declared` is empty (even if `granted`
 *   is `null`); `false` when `granted` is `null`; `false` when a file of
 *   `declared` has no item with the same `path` in `granted`, or is declared
 *   `read-write` while `granted` has it `read`; `false` when a process or a
 *   variable of `declared` is not in `granted`; `true` otherwise.
 */
export function consentCovers(granted: ConsentScope | null, declared: ConsentScope): boolean {
  if (isEmptyScope(declared)) return true;
  if (!granted) return false;
  const grantedAccess = new Map(granted.files.map((file) => [file.path, file.access]));
  for (const file of declared.files) {
    const access = grantedAccess.get(file.path);
    if (access === undefined || (file.access === 'read-write' && access !== 'read-write'))
      return false;
  }
  return (
    declared.processes.every((name) => granted.processes.includes(name)) &&
    declared.env.every((name) => granted.env.includes(name))
  );
}
