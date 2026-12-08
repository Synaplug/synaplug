[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / declaredPathRefusal

# Function: declaredPathRefusal()

> **declaredPathRefusal**(`value`): [`DeclaredPathRefusal`](../type-aliases/DeclaredPathRefusal.md) \| `null`

Judges the shape of a declared path, before any resolution. The checks run
in this order, and the first that fails gives the refusal:
1. `metachar`: [hasPathMetacharacter](hasPathMetacharacter.md) is true;
2. `relative`: the path does not start with `/`, is not a drive path (a
   letter, `:`, then a backslash or `/`), and is neither `~` nor starts
   with `~/`;
3. `parent_segment`: after removing the leading `~` (home paths) or the
   drive letter and `:` (drive paths), a segment split on `/` or on a
   backslash is `..` or `.`; empty segments are ignored;
4. `root` (absolute or drive path) or `home_root` (home path): no segment is
   left.

The areas of the host and of other connectors are not checked here: the
host checks them when it resolves the path. Empty segments (`/a//b`) and a
trailing separator are accepted.

## Parameters

### value

`string`

The path as declared in the manifest.

## Returns

[`DeclaredPathRefusal`](../type-aliases/DeclaredPathRefusal.md) \| `null`

`null` if the path is accepted, otherwise the
  [DeclaredPathRefusal](../type-aliases/DeclaredPathRefusal.md) of the first failed check.
