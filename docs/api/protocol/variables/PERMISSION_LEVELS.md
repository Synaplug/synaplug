[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / PERMISSION\_LEVELS

# Variable: PERMISSION\_LEVELS

> `const` **PERMISSION\_LEVELS**: readonly \[`"isolated"`, `"files"`, `"unsandboxed"`\]

The computed permission levels, from the most to the least confined:
- `isolated`: no file and no process declared (network, `oauth`, `storage`
  and `env` do not change the level);
- `files`: at least one file, no process;
- `unsandboxed`: at least one process; `--allow-child-process` allows every
  program, so the connector leaves the sandbox.

The level is never declared: [permissionLevelOf](../functions/permissionLevelOf.md) computes it.
