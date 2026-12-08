[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / MOCKUP\_FAILURE\_KINDS

# Variable: MOCKUP\_FAILURE\_KINDS

> `const` **MOCKUP\_FAILURE\_KINDS**: readonly \[`"timeout"`, `"network"`, `"unreachable"`, `"unavailable"`, `"rejected"`, `"auth"`, `"quota"`\]

Failure kinds:
- `timeout`, `network`: the request went out, the response was lost;
- `unreachable`: the request never went out;
- `unavailable`: the service cannot serve it (overload, 5xx);
- `rejected`: the request itself is refused;
- `auth`: credentials missing or refused; `quota`: quota exhausted.

What distinguishes `timeout` from `network` is not specified beyond this
shared description.
