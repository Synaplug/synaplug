[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / CAPABILITY\_SOURCES

# Variable: CAPABILITY\_SOURCES

> `const` **CAPABILITY\_SOURCES**: readonly \[`"declared"`, `"detected"`, `"manual"`, `"default"`\]

Where each value comes from: stated by the provider (`declared`), observed by
a probe (`detected`), corrected by hand (`manual`), or a fallback default
(`default`). A missing field counts as `declared`.
