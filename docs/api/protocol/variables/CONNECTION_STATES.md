[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / CONNECTION\_STATES

# Variable: CONNECTION\_STATES

> `const` **CONNECTION\_STATES**: readonly \[`"ok"`, `"auth"`, `"unreachable"`, `"incompatible"`\]

The states of a connection: `ok` (it works), `auth` (the credentials were
rejected), `unreachable` (the provider could not be reached, or did not
answer in time), `incompatible` (any other failure).
