[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / PERMISSION\_LIMITS

# Variable: PERMISSION\_LIMITS

> `const` **PERMISSION\_LIMITS**: `object`

The bounds of the `permissions` block. The bounds of `network` (at most 64
items of at most 256 characters) are written in [permissionsSchema](permissionsSchema.md)
and are not part of this object.

## Type Declaration

### env

> `readonly` **env**: `32` = `32`

At most 32 items in `env`.

### files

> `readonly` **files**: `32` = `32`

At most 32 items in `files`.

### pathChars

> `readonly` **pathChars**: `1024` = `1_024`

At most 1,024 characters (Unicode code points) in a `files[].path` and in
a `processes` item.

### processes

> `readonly` **processes**: `32` = `32`

At most 32 items in `processes`.
