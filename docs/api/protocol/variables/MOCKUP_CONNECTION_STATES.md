[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / MOCKUP\_CONNECTION\_STATES

# Variable: MOCKUP\_CONNECTION\_STATES

> `const` **MOCKUP\_CONNECTION\_STATES**: readonly \[`"ok"`, `"auth"`, `"unreachable"`, `"incompatible"`\]

`mockup.testConnection` (`test-connection` flag): tests the connection,
without any paid call. Same states as `ai.testConnection` (`CONNECTION_STATES`).

The states of a `mockup.testConnection` result: `ok`, `auth`, `unreachable`,
`incompatible`, the same values in the same order as
[CONNECTION\_STATES](CONNECTION_STATES.md).
