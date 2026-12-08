[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / DeclaredPathRefusal

# Type Alias: DeclaredPathRefusal

> **DeclaredPathRefusal** = `"relative"` \| `"parent_segment"` \| `"root"` \| `"home_root"` \| `"metachar"`

The shape of a declared path, before any resolution: absolute (`/…`,
`C:\…`) or under the user's home folder (`~/…`); never relative, never
`..`, never the root nor `~` alone. The areas of the host and of other
connectors are checked by the host when it resolves the path.

The reasons [declaredPathRefusal](../functions/declaredPathRefusal.md) returns:
- `relative`: neither `/…`, nor a drive path (a letter, `:`, then a
  backslash or `/`), nor `~` or `~/…` (so `Documents` and `~user/x` are
  refused);
- `parent_segment`: a segment is `..` or `.`;
- `root`: an absolute or drive path with no segment (`/`, `C:/`);
- `home_root`: a home path with no segment (`~`, `~/`);
- `metachar`: the path contains a character of [hasPathMetacharacter](../functions/hasPathMetacharacter.md).
