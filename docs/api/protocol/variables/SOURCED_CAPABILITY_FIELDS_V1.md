[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / SOURCED\_CAPABILITY\_FIELDS\_V1

# Variable: SOURCED\_CAPABILITY\_FIELDS\_V1

> `const` **SOURCED\_CAPABILITY\_FIELDS\_V1**: readonly \[`"contextWindow"`, `"maxOutput"`, `"vision"`, `"tools"`, `"forcedToolChoice"`, `"reasoning"`\]

The v1 capabilities whose origin is tracked in `sources`. FROZEN list:
`sources` is a record with closed keys, and an extra key would be rejected by
an older peer (connector fault). Capabilities tracked since then go through
`extraSources`.
