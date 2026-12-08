[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / needsConsent

# Function: needsConsent()

> **needsConsent**(`permissions`): `boolean`

Consent is required from the "files" level up; a kept environment variable
also requires it (it may carry a secret from the machine).

## Parameters

### permissions

A parsed `permissions` block.

#### env?

`string`[] = `...`

The names of the variables kept in the connector's otherwise emptied
environment: at most 32 items (`PERMISSION_LIMITS.env`), each matching
`^[A-Za-z_][A-Za-z0-9_]{0,127}$` and accepted by [envNameRefusal](envNameRefusal.md);
otherwise the issue message is
`variable reserved for the host, or named like a secret`. Any item
requires the user's consent (it may carry a secret from the machine) but
does not change the level.

#### files?

`object`[] = `...`

The file system paths the connector reads or writes: at most 32 items
(`PERMISSION_LIMITS.files`), each a [filePermissionSchema](../variables/filePermissionSchema.md). Any item
raises the level to `files` and requires the user's consent.

#### network

`string`[] = `...`

The origins the connector talks to, plus [LOOPBACK\_PERMISSION](../variables/LOOPBACK_PERMISSION.md) for
the local machine: at most 64 items, each at most 256 characters (Unicode
code points). The syntax of an origin is not specified; any string is
accepted, an empty one included. Shown to the user, not filtered in this
version, and never part of the consent scope.

#### oauth

`boolean` = `...`

Reserved for a later version of the protocol. What a host does when it is
`true` is not specified.

#### processes?

`string`[] = `...`

The programs the connector may start: at most 32 items
(`PERMISSION_LIMITS.processes`), each 1 to 1,024 characters
(`PERMISSION_LIMITS.pathChars`, Unicode code points) and either an
executable name matching `^[A-Za-z0-9._+-]{1,128}$` or a path accepted by
[declaredPathRefusal](declaredPathRefusal.md); otherwise the issue message is
`expected an executable name or absolute path`. Shown to the user; the
host passes `--allow-child-process`, which allows every program, so any
item raises the level to `unsandboxed` and requires the user's consent.
The name pattern also accepts `.` and `..`.

#### storage

`boolean` = `...`

Informational only since protocol 1.1: the connector is always given its own data folder.

## Returns

`boolean`

`true` as soon as the block declares a file, a process or an
  environment variable (its [consentScopeOf](consentScopeOf.md) scope is not empty);
  `false` for a block with only `network`, `oauth` and `storage`, whatever
  their values.
