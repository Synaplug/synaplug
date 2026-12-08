[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / ConsentScope

# Interface: ConsentScope

What the user's consent covers, in a canonical form (sorted, without duplicates).
`network`, `oauth` and `storage` are not part of it. Built by
[consentScopeOf](../functions/consentScopeOf.md).

## Properties

### env

> **env**: `string`[]

The declared environment variable names, without duplicates, sorted in UTF-16 code unit order.

***

### files

> **files**: `object`[]

One item per distinct `path` string, with the wider access when a path is
declared twice (`read-write` over `read`), sorted by `path` in UTF-16 code
unit order.

#### access

> **access**: `"read"` \| `"read-write"`

The access requested: `read` or `read-write` ([FILE\_ACCESS](../variables/FILE_ACCESS.md)).

#### path

> **path**: `string`

The declared path: 1 to 1,024 characters (`PERMISSION_LIMITS.pathChars`,
Unicode code points), and [declaredPathRefusal](../functions/declaredPathRefusal.md) must return `null`.
The host resolves it to a real path; this package does not.

***

### processes

> **processes**: `string`[]

The declared processes, without duplicates, sorted in UTF-16 code unit order.
