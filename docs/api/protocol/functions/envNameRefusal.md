[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / envNameRefusal

# Function: envNameRefusal()

> **envNameRefusal**(`name`): `"reserved"` \| `"secret_like"` \| `null`

The variables a connector may never request: those the host sets or that
would change the sandbox (`reserved`), and those whose name suggests a
secret (`secret_like`: key, token, password…); a connector receives its
secrets through `host.secrets`, never through the machine's environment.

The name is compared in uppercase, in this order:
1. `reserved`: it starts with `NODE_`, `ELECTRON_`, `SYNAPLUG_`, `LD_` or
   `DYLD_`, or is `HTTPS_PROXY`, `HTTP_PROXY` or `NO_PROXY`;
2. `secret_like`: it contains `KEY`, `TOKEN`, `SECRET`, `PASSWORD`,
   `PASSWD`, `CREDENTIAL` or `AUTH` anywhere (a substring test, so `AUTHOR`
   and `KEYBOARD_LAYOUT` are refused too).

The syntax of the name (`^[A-Za-z_][A-Za-z0-9_]{0,127}$`) is checked by
[permissionsSchema](../variables/permissionsSchema.md), not here.

## Parameters

### name

`string`

The name of an environment variable.

## Returns

`"reserved"` \| `"secret_like"` \| `null`

`'reserved'` or `'secret_like'` if the name is refused, `null` if
  the connector may keep it.
