# Permissions

A connector declares what it needs beyond its own process in the `permissions` block of its manifest: network origins, file system paths, programs it may start, and environment variables it keeps. The block has one declarative schema for every host. From it, the reference implementation computes a permission level (`isolated`, `files` or `unsandboxed`), a canonical consent scope, whether the user's consent is needed, and whether a consent already given still covers a new declaration. This page defines each permission, its syntax and refusals, the computed level, and the scope and coverage of the user's consent.

Source: [`permissions.ts`](../../packages/protocol/src/permissions.ts), [`manifest.ts`](../../packages/protocol/src/manifest.ts) (the `permissions` field). JSON Schema: the `permissions` property of [`schemas/manifest-v1.schema.json`](../../packages/protocol/schemas/manifest-v1.schema.json).

Related pages: [Overview](overview.md), [Connector manifest](manifest.md), [Host services](host-services.md), [Lifecycle and base messages](lifecycle.md).

## Terminology

The code names the two peers "core" and "plugin": "core" is the host application, "plugin" is the connector (the type of the block is `PluginPermissions`). This page uses "host" and "connector" in prose and keeps the code identifiers unchanged.

The reference implementation is the `@synaplug/protocol` package. A block that does not satisfy a rule marked MUST makes the manifest invalid: `permissionsSchema` refuses it, and `readManifest` returns the refusal `invalid`.

## The `permissions` block

`permissionsSchema` is strict: a permission it does not define (for example `clipboard`) makes the manifest invalid.

| Field       | Type                      | Required | Constraints                                                                                                |
| ----------- | ------------------------- | -------- | ---------------------------------------------------------------------------------------------------------- |
| `network`   | array of strings          | yes      | At most 64 items, each at most 256 characters.                                                             |
| `oauth`     | boolean                   | yes      |                                                                                                            |
| `storage`   | boolean                   | yes      |                                                                                                            |
| `files`     | array of file permissions | no       | At most 32 items (`PERMISSION_LIMITS.files`). See [Files](#files).                                         |
| `processes` | array of strings          | no       | At most 32 items (`PERMISSION_LIMITS.processes`), each 1 to 1,024 characters. See [Processes](#processes). |
| `env`       | array of strings          | no       | At most 32 items (`PERMISSION_LIMITS.env`). See [Environment variables](#environment-variables).           |

`PERMISSION_LIMITS` is `{ files: 32, processes: 32, env: 32, pathChars: 1024 }`. The limits of `network` (64 items of 256 characters) are written in the schema and are not part of `PERMISSION_LIMITS`.

A connector that only talks to its provider declares the three required fields. This block was already valid in protocol 1.0 (where `files`, `processes` and `env` did not exist):

```json
{ "network": ["https://api.example.org"], "oauth": false, "storage": true }
```

A connector that reads a folder of the user and keeps one variable:

```json
{
  "network": ["https://api.example.org"],
  "oauth": false,
  "storage": true,
  "files": [
    { "path": "~/Documents/Notes", "access": "read" },
    { "path": "/opt/acme/cache", "access": "read-write" }
  ],
  "env": ["LANG"]
}
```

A connector that starts programs:

```json
{
  "network": ["loopback"],
  "oauth": false,
  "storage": false,
  "processes": ["git", "/usr/local/bin/ffmpeg"]
}
```

The three blocks are valid against `permissionsSchema`. Their computed levels are `isolated`, `files` and `unsandboxed`.

## Network

`network` lists the origins the connector talks to. `LOOPBACK_PERMISSION` is the value `'loopback'`, which stands for the local machine.

> **Unspecified.** The schema checks only the number and the length of the strings: it does not define the syntax of an origin (scheme, port, wildcard), and accepts any string, including an empty one. How a host displays or matches `loopback` is not defined.

> **Known limitation.** The package documentation states that network permissions are shown to the user but not filtered in this version, because the Node.js permission model does not filter network access. `network` never enters the consent scope: a connector that only declares network access needs no consent (see [Consent](#consent)).

## OAuth and storage

- `oauth` is reserved for a later version of the protocol. The `host.oauth.authorize` request is defined in the protocol, and the error code `NOT_IMPLEMENTED` (`-32003`) is described as the answer to a reserved method that is not served yet, such as OAuth. This package does not tie the request to this flag.
- `storage` is informational only since protocol 1.1: the connector is always given its own data folder.

> **Unspecified.** The package does not define what a host does when `oauth` is `true`, nor where the connector's data folder is or how the connector learns its location.

## Files

Each item of `files` is strict (`filePermissionSchema`, type `FilePermission`):

| Field    | Type   | Required | Constraints                                                                                        |
| -------- | ------ | -------- | -------------------------------------------------------------------------------------------------- |
| `path`   | string | yes      | 1 to 1,024 characters (`PERMISSION_LIMITS.pathChars`); `declaredPathRefusal(path)` MUST be `null`. |
| `access` | string | yes      | One of `read`, `read-write` (`FILE_ACCESS`, type `FileAccess`).                                    |

A refused path gives the issue message `path refused: must be absolute or under ~/, without .., and neither the root nor ~ alone`.

### Path syntax

`declaredPathRefusal(value)` judges the shape of a declared path, before any resolution, and returns `null` (accepted) or a `DeclaredPathRefusal`. The checks run in this order:

| Order | Refusal          | Condition                                                                                                                                                        |
| ----- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | `metachar`       | `hasPathMetacharacter(value)`: the path contains `*`, `?`, `,`, `"`, a control character below U+0020, or U+007F.                                                |
| 2     | `relative`       | The path does not start with `/`, is not a drive path (a letter, `:`, then `\` or `/`), and is neither `~` nor starts with `~/`.                                 |
| 3     | `parent_segment` | After removing the leading `~` (home paths) or the drive letter and `:` (drive paths), a segment split on `/` or `\` is `..` or `.`. Empty segments are ignored. |
| 4     | `root`           | No segment is left, for an absolute or drive path (`/`, `C:\`, `C:/`).                                                                                           |
| 4     | `home_root`      | No segment is left, for a home path (`~`, `~/`, `~//`).                                                                                                          |

The characters refused by `metachar` would widen access beyond the path shown when the path is passed to the Node.js permission flags: `*` and `?` are wildcards, `,` separates list items.

| `declaredPathRefusal(…)` | Result             |
| ------------------------ | ------------------ |
| `'~/Documents/Notes'`    | `null`             |
| `'/opt/tools'`           | `null`             |
| `'C:\\Tools'`            | `null`             |
| `'Documents'`            | `'relative'`       |
| `'~user/x'`              | `'relative'`       |
| `'~/../etc'`             | `'parent_segment'` |
| `'/a/./b'`               | `'parent_segment'` |
| `'/'`                    | `'root'`           |
| `'C:\\'`                 | `'root'`           |
| `'~'`                    | `'home_root'`      |
| `'~/'`                   | `'home_root'`      |
| `'/opt/*'`               | `'metachar'`       |
| `'~/Notes,/etc'`         | `'metachar'`       |

The arguments are written as JavaScript string literals: `\\` stands for one backslash.

### Host enforcement (informative)

The package documentation describes the intended enforcement: the host resolves each declared path to a real path and passes it to the connector process as `--allow-fs-read` (access `read`) or `--allow-fs-write` (access `read-write`); a path never designates the data of the host or of other connectors, which the host checks when it resolves the path. None of this is performed by this package.

> **Unspecified.** The resolution of `~/`, of symbolic links and of drive paths on a system that does not use them, the list of areas a host refuses, and what a host does when a path does not exist are not defined.

> **Known limitation.** Only the characters listed above are refused: C1 control characters (U+0080 to U+009F) and spaces are accepted. Empty segments are accepted (`/a//b`), and a trailing separator is kept (`~/a/` is a different path from `~/a` for the consent scope).

## Processes

Each item of `processes` is a string of 1 to 1,024 characters that MUST be either:

- an executable name matching `^[A-Za-z0-9._+-]{1,128}$` (for example `git`), or
- a path accepted by `declaredPathRefusal` (for example `/usr/local/bin/ffmpeg`, `~/bin/tool`, `C:\Tools\x.exe`).

Anything else is refused with the issue message `expected an executable name or absolute path` (for example `bin/sh` or `bin/sh -c x`).

A program the connector starts is declared as a process, whatever it does.

### Host enforcement (informative)

The package documentation states that the listed programs are shown to the user, and that the host passes `--allow-child-process` to the connector process. This flag allows every program: the Node.js permission model does not filter per program, so a connector that declares any process leaves the sandbox. This is why its level is `unsandboxed`.

> **Unspecified.** How a host resolves an executable name (search path, file extension) is not defined.

> **Known limitation.** The name pattern accepts `.` and `..` as executable names. The list is not enforced program by program.

## Environment variables

Each item of `env` is the name of a variable that the connector keeps in its otherwise emptied environment. A name MUST match `^[A-Za-z_][A-Za-z0-9_]{0,127}$` and `envNameRefusal(name)` MUST be `null`; otherwise the issue message is `variable reserved for the host, or named like a secret`.

`envNameRefusal(name)` compares the name in uppercase and returns, in this order:

1. `'reserved'` when the name starts with `NODE_`, `ELECTRON_`, `SYNAPLUG_`, `LD_` or `DYLD_`, or is `HTTPS_PROXY`, `HTTP_PROXY` or `NO_PROXY`: variables the host sets or that would change the sandbox;
2. `'secret_like'` when the name contains `KEY`, `TOKEN`, `SECRET`, `PASSWORD`, `PASSWD`, `CREDENTIAL` or `AUTH`: a connector receives its secrets through `host.secrets.get`, never through the machine's environment;
3. `null` otherwise.

| `envNameRefusal(…)`                             | Result          |
| ----------------------------------------------- | --------------- |
| `'HOME'`, `'PATH'`                              | `null`          |
| `'NODE_OPTIONS'`, `'node_options'`              | `'reserved'`    |
| `'LD_PRELOAD'`, `'DYLD_INSERT_LIBRARIES'`       | `'reserved'`    |
| `'HTTPS_PROXY'`, `'http_proxy'`                 | `'reserved'`    |
| `'GITHUB_TOKEN'`, `'DB_PASSWORD'`, `'NPM_AUTH'` | `'secret_like'` |

A kept variable requires the user's consent, because it may carry a secret from the machine (see [Consent](#consent)).

> **Known limitation.** The `secret_like` test matches substrings, so names such as `AUTHOR` or `KEYBOARD_LAYOUT` are refused. The reserved list names the `ELECTRON_` prefix, which belongs to one runtime, and only three proxy variables (`ALL_PROXY`, for example, is not reserved).

> **Known limitation.** `envNameRefusal` lists the names it refuses, not the names it accepts, so it is not a security boundary. A secret kept under a name the test does not match passes (`DATABASE_URL`, for example), and so do variables that steer other programs (`PATH`, `PYTHONPATH`, `GIT_SSH_COMMAND`, `BASH_ENV`). What the protocol provides is consent: a block that declares `env` needs the user's consent (`needsConsent`), and a host is expected to show every declared name.

## Computed level

The level is computed, never declared. `PERMISSION_LEVELS` is `['isolated', 'files', 'unsandboxed']` (type `PermissionLevel`). `permissionLevelOf(permissions)` returns:

1. `'unsandboxed'` when `processes` has at least one item;
2. otherwise `'files'` when `files` has at least one item;
3. otherwise `'isolated'`.

`network`, `oauth`, `storage` and `env` do not change the level: `{ network: ['loopback'], oauth: false, storage: true, env: ['HOME'] }` is `isolated`.

## Consent

### Scope

`ConsentScope` is what the user's consent covers, in a canonical form:

| Field       | Type                      | Content                                         |
| ----------- | ------------------------- | ----------------------------------------------- |
| `files`     | array of `FilePermission` | One item per distinct `path`, sorted by `path`. |
| `processes` | array of strings          | Distinct values, sorted.                        |
| `env`       | array of strings          | Distinct values, sorted.                        |

`consentScopeOf(permissions)` builds it from a block:

- for `files`, two items with the same `path` string become one, and the wider access wins (`read-write` over `read`);
- `processes` and `env` lose their duplicates;
- every list is sorted by UTF-16 code unit order (so `/Z` sorts before `/a`, and `B` before `a`);
- `network`, `oauth` and `storage` are not part of the scope.

From `test/permissions.test.ts`, this block:

```json
{
  "network": ["https://api.example.com"],
  "oauth": false,
  "storage": true,
  "files": [
    { "path": "~/b", "access": "read" },
    { "path": "~/a", "access": "read" },
    { "path": "~/b", "access": "read-write" }
  ],
  "processes": ["z", "a", "z"]
}
```

has this scope:

```json
{
  "files": [
    { "path": "~/a", "access": "read" },
    { "path": "~/b", "access": "read-write" }
  ],
  "processes": ["a", "z"],
  "env": []
}
```

`isEmptyScope(scope)` is true when the three lists are empty.

### When consent is needed

`needsConsent(permissions)` is true when the scope of the block is not empty: as soon as the connector declares a file, a process or an environment variable. A block with only `network`, `oauth` and `storage` needs no consent, whatever their values.

### Coverage

`consentCovers(granted, declared)` tells whether a consent already given (`granted`, or `null` when none was given) covers the scope of a declaration (`declared`), for example the scope of an updated version of the connector. It returns:

1. `true` when `declared` is empty, even if `granted` is `null`;
2. `false` when `granted` is `null`;
3. `false` when a file of `declared` has no item with the same `path` in `granted`, or is declared `read-write` while `granted` has it `read`;
4. `false` when a process or a variable of `declared` is not in `granted`;
5. `true` otherwise.

So a new permission or a widened access requires consent again; a narrower declaration (`read` where `read-write` was granted, or fewer items) does not.

Following the cases of `test/permissions.test.ts`, with `granted` the scope of `files: [{ path: '~/x', access: 'read' }]` and `processes: ['git']`:

| `declared` is the scope of                       | `consentCovers` |
| ------------------------------------------------ | --------------- |
| `files: [{ path: '~/x', access: 'read' }]`       | `true`          |
| `files: [{ path: '~/x', access: 'read-write' }]` | `false`         |
| `files: [{ path: '~/y', access: 'read' }]`       | `false`         |
| `processes: ['git', 'ffmpeg']`                   | `false`         |
| `env: ['HOME']`                                  | `false`         |

`consentCovers(null, scope)` is `true` for the scope of a network-only block, and `false` for the scope above.

> **Known limitation.** Paths are compared as exact strings, with no normalization and no containment: a grant for `~/a` does not cover `~/a/b`, nor `~/a/`.

> **Unspecified.** The package does not define how a host presents the request for consent, where it stores the granted scope, whether a consent is kept per connector or per version, or how a user withdraws it.

## Exported symbols

From `@synaplug/protocol` (`permissions.ts`): `LOOPBACK_PERMISSION`, `FILE_ACCESS`, `FileAccess`, `PERMISSION_LEVELS`, `PermissionLevel`, `PERMISSION_LIMITS`, `DeclaredPathRefusal`, `hasPathMetacharacter`, `declaredPathRefusal`, `envNameRefusal`, `filePermissionSchema`, `FilePermission`, `permissionsSchema`, `PluginPermissions`, `permissionLevelOf`, `ConsentScope`, `consentScopeOf`, `isEmptyScope`, `needsConsent`, `consentCovers`.
