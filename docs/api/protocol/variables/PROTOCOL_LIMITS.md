[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / PROTOCOL\_LIMITS

# Variable: PROTOCOL\_LIMITS

> `const` **PROTOCOL\_LIMITS**: `object`

The named bounds of the base messages and of the `ai.chat` family. Other
bounds are written inline in the schemas. String lengths are counted in
characters, that is Unicode code points (as zod counts them), never in
bytes.

## Type Declaration

### idChars

> `readonly` **idChars**: `256` = `256`

Maximum length of a connection or model identifier (`id` of a connection
view and of a model entry, `connectionId`, `model`): 256 characters
(Unicode code points), with a minimum of 1.

### imageBase64Chars

> `readonly` **imageBase64Chars**: `number`

One base64 image in a message (at most 25 MiB once decoded).

The maximum length of the base64 `data` of one `image` content block:
34,952,538 characters, that is `Math.ceil((25 × 1,024 × 1,024 × 4) / 3) + 4`,
the base64 length of a 25 MiB image plus 4.

### logMessageChars

> `readonly` **logMessageChars**: `4096` = `4_096`

Maximum length of the `message` of `host.log`: 4,096 characters (Unicode code points).

### messages

> `readonly` **messages**: `2000` = `2_000`

Maximum number of `messages` in one `ai.chat` request: 2,000 elements.

### models

> `readonly` **models**: `2000` = `2_000`

Maximum number of `models` in an `ai.listModels` result: 2,000 elements;
also the maximum `modelCount` of an `ai.testConnection` result.

### providerStateBytes

> `readonly` **providerStateBytes**: `number`

One `provider_state` per message (measured in string length, not bytes).

The maximum length of the `data` string of one `provider_state` content
block: 262,144 (256 × 1,024) characters (Unicode code points), despite
the name. The schema does not limit the number of `provider_state` blocks
in a message.

### secretChars

> `readonly` **secretChars**: `number`

Maximum length of a secret value (`host.secrets.get` result,
`host.secrets.set` params, `secrets` of a connection draft): 65,536
(64 × 1,024) characters (Unicode code points).

### textChars

> `readonly` **textChars**: `number`

Maximum length of `systemPrompt`, of the `text` of a `text` block and of
the `content` of a `tool_result` block: 4,194,304 (4 × 1,024 × 1,024)
characters (Unicode code points).

### tools

> `readonly` **tools**: `256` = `256`

Maximum number of `tools` in one `ai.chat` request: 256 elements.
