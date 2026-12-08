[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / remoteRefSchema

# Variable: remoteRefSchema

> `const` **remoteRefSchema**: `ZodRecord`\<`ZodString`, `ZodUnion`\<readonly \[`ZodString`, `ZodNumber`, `ZodBoolean`, `ZodNull`\]\>\>

An opaque reference to a screen at the provider; the host stores it and returns it unchanged.

An object whose keys have at most 64 characters and whose values are a
string of at most 4,096 characters, a number, a boolean or `null` (no nested
object or array). Its JSON serialization has at most 16,384 serialized
characters (`MOCKUP_LIMITS.remoteJsonChars`; message `reference too large`).
