# Security considerations

A Synaplug host runs code it did not write, and that code relays content produced by remote
services. This page collects the security properties that follow from the schemas and the pure
functions of `@synaplug/protocol`: process confinement and declared permissions, secrets, strict
message validation, size bounds, address admission and the private-address guard, signed update
feeds and key continuity, and the handling of untrusted model and provider output. For each
topic it says what the protocol guarantees by itself and what it leaves to the host.

Source: [`permissions.ts`](../../packages/protocol/src/permissions.ts),
[`protocol.ts`](../../packages/protocol/src/protocol.ts),
[`jsonRpc.ts`](../../packages/protocol/src/jsonRpc.ts),
[`rpcPeer.ts`](../../packages/protocol/src/rpcPeer.ts),
[`manifest.ts`](../../packages/protocol/src/manifest.ts),
[`imageGeneration.ts`](../../packages/protocol/src/imageGeneration.ts),
[`mockup.ts`](../../packages/protocol/src/mockup.ts),
[`feed/catalog.ts`](../../packages/protocol/src/feed/catalog.ts),
[`feed/thirdPartyUpdates.ts`](../../packages/protocol/src/feed/thirdPartyUpdates.ts)

Related pages: [permissions.md](permissions.md), [host-services.md](host-services.md),
[feed.md](feed.md), [limits.md](limits.md), [reference-peer.md](reference-peer.md),
[conformance.md](conformance.md).

In the code, "core" names the host and "plugin" names the connector (`CORE_REQUESTS`,
`PLUGIN_REQUESTS`, `PluginPermissions`). This page says "host" and "connector".

## Scope: what the package can guarantee

Every module of `@synaplug/protocol` is pure: it imports only `zod` and its own files, and calls no
environment API (no network, disk, clock, randomness, process or timer), as `purity.test.ts`
checks. The package therefore guarantees the _shape_ of everything that crosses the boundary
(messages, manifests, feeds) and provides the _decisions_ (permission level, consent, address
admission, update plans) as pure functions. Everything that acts on the machine is the host's:
starting the process, applying the sandbox, storing secrets, verifying signatures, resolving
names, downloading packages, rendering content.

## Threat model

The code treats three parties as untrusted by the host:

- the **connector**: a message from it that fails the schemas is a connector fault (header of
  `protocol.ts`), and its permissions are shown to the user and confined as far as the host can;
- the **remote service** the connector talks to (model provider, mockup provider): its output
  reaches the host as raw content that the host validates before any use (headers of
  `mockup.ts` and `imageGeneration.ts`);
- the **network path to update feeds**: feeds are signed, and their freshness and serial are
  checked, so that a feed held back or replayed stops being used (`judgeCatalog`).

> **Unspecified.** The protocol does not say whether a connector must trust the host, nor
> defines any authentication of the host to the connector. The connector is a child process of
> the host and receives what the host sends.

## Process confinement and declared permissions

A connector runs in its own process, started by the host. Its manifest declares the runtime
(`entry.runtime`, only `node` in `synaplug/1`) and the permissions it needs beyond its process
(`permissionsSchema`, strict: an unknown permission makes the manifest invalid).

| Permission  | What the source says the host does with it                                                                                                                                                                                                                           |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `network`   | Origins, plus `loopback` (`LOOPBACK_PERMISSION`). Shown to the user, not filtered in protocol 1.                                                                                                                                                                     |
| `files`     | Absolute paths or paths under `~/`, `read` or `read-write`. Resolved by the host to real paths and passed to the Node.js permission model as `--allow-fs-read` / `--allow-fs-write`. Never the root, nor `~` alone, nor the data of the host or of other connectors. |
| `processes` | Executable names or absolute paths, shown to the user. Passed as `--allow-child-process`, which is all or nothing: the connector then leaves the sandbox.                                                                                                            |
| `env`       | Names of the environment variables kept in an otherwise emptied environment.                                                                                                                                                                                         |
| `oauth`     | Reserved for a later version.                                                                                                                                                                                                                                        |
| `storage`   | Informational only since 1.1: the connector always gets its own data folder.                                                                                                                                                                                         |

The level is computed, never declared (`permissionLevelOf`): `isolated` (no file or process
permission), `files` (at least one file permission), `unsandboxed` (at least one process
permission). The user's consent is required as soon as a file, process or environment permission
is declared (`needsConsent`), and asked again when the declared scope grows: a new path, a path
widened from `read` to `read-write`, a new process or a new variable (`consentCovers`, on the
canonical form `consentScopeOf`).

The schema refuses, at validation time:

- a declared path that is relative, contains a `.` or `..` segment, is the root or `~` alone, or
  contains a metacharacter that would widen access when passed as a flag: `*`, `?`, `,`, `"`, or
  a control character (`declaredPathRefusal`, `hasPathMetacharacter`);
- an environment variable reserved for the host or for the sandbox: names starting with `NODE_`,
  `ELECTRON_`, `SYNAPLUG_`, `LD_` or `DYLD_`, and `HTTP_PROXY`, `HTTPS_PROXY`, `NO_PROXY`
  (`envNameRefusal` returns `reserved`);
- an environment variable whose name suggests a secret: any name containing `KEY`, `TOKEN`,
  `SECRET`, `PASSWORD`, `PASSWD`, `CREDENTIAL` or `AUTH`, case-insensitively (`secret_like`).

These two tests on environment variables refuse known names; they do not define the names that
are safe. A secret kept under another name (`DATABASE_URL`, for example) and a variable that
steers other programs (`PATH`, `PYTHONPATH`, `GIT_SSH_COMMAND`, `BASH_ENV`) both pass. The filter
is not a security boundary: a block that declares `env` needs the user's consent, and a host is
expected to show every declared name (see
[permissions.md](permissions.md#environment-variables)).

At launch, the connector reports what it observes about its own sandbox in the `initialize`
result: `sandbox.permission` is whether the Node.js permission model is active, checked on every
launch.

A permissions block of level `files`, which needs consent:

```json
{
  "network": ["https://api.acme.example", "loopback"],
  "oauth": false,
  "storage": false,
  "files": [{ "path": "~/Documents/acme", "access": "read" }],
  "env": ["ACME_REGION"]
}
```

What the package guarantees: the shape of the declaration, the refusals above, the computed level
and the consent decisions. What it leaves to the host: starting the process with the matching
flags, emptying the environment, resolving declared paths to real paths and refusing those inside
the host's or another connector's data, providing the data folder, showing the permissions and
recording the consent.

> **Known limitation.** Network permissions are not enforced in protocol 1: they are shown, not
> filtered, because the Node.js permission model the source relies on does not filter the
> network. A connector with any `processes` permission is outside the sandbox, because
> `--allow-child-process` cannot be limited to the declared programs.

> **Known limitation.** The confinement described by the source is the Node.js permission model
> (`--allow-fs-read`, `--allow-fs-write`, `--allow-child-process`, `sandbox.permission`). The
> protocol defines no equivalent for another runtime, and `entry.runtime` accepts only `node`.

> **Unspecified.** The form of a `network` entry (an origin, a host name, a wildcard) is not
> validated: it is any string of at most 256 characters.

> **Unspecified.** What a host does when `sandbox.permission` is `false`, or differs from what it
> expected, is not defined.

## Secrets

Secrets never reach the connector through the messages that describe connections:

- the connection view sent in `initialize` and `connections.changed` (`connectionViewSchema`)
  holds the connection `id`, its `name`, the values of its non-secret `settings`, and in
  `secretsSet` only the NAMES of the secret fields for which the host has a stored value;
- a connector reads a secret on demand with `host.secrets.get` and stores one with
  `host.secrets.set`, both scoped by `connectionId` and `field`, values of at most 65,536
  characters (`PROTOCOL_LIMITS.secretChars`);
- the one exception is `ai.testConnection` with a `draft`: the connection as entered and not yet
  saved, whose `secrets` are supplied for this single call only (`connectionDraftSchema`);
- a connector never receives secrets through the machine's environment: the `env` permission
  refuses names that look like secrets (see above).

A connection view, as the connector sees it:

```json
{
  "jsonrpc": "2.0",
  "method": "connections.changed",
  "params": {
    "connections": [
      {
        "id": "conn-1",
        "name": "Work account",
        "settings": { "baseUrl": "https://api.acme.example" },
        "secretsSet": ["apiKey"]
      }
    ]
  }
}
```

The connector then asks for the secret:

```json
{
  "jsonrpc": "2.0",
  "id": 7,
  "method": "host.secrets.get",
  "params": { "connectionId": "conn-1", "field": "apiKey" }
}
```

A host refuses a `host.*` request it will not serve with `HOST_REFUSED` (`-32002`); the source
gives "a secret of another connection" as the example:

```json
{
  "jsonrpc": "2.0",
  "id": 7,
  "error": { "code": -32002, "message": "secret of another connection" }
}
```

What the package guarantees: secrets have no field in the connection view, and the methods that
carry them are typed and bounded. What it leaves to the host: storing secrets, deciding which
`connectionId` and `field` a connector may read or write, and refusing the rest.

> **Unspecified.** The access rule of `host.secrets.get` and `host.secrets.set` is not written
> down: whether a connector may read only its own connections, only the fields its manifest
> declares with `type: "secret"`, or any field it names. The schema accepts any `field` of 1 to
> 64 characters.

> **Unspecified.** The meaning of `host.secrets.set` with `value: null` (erase the secret, or
> store an empty one) is not defined.

> **Unspecified.** `host.oauth.authorize` is reserved: `NOT_IMPLEMENTED` (`-32003`) exists for "a
> method reserved by the protocol but not served yet (e.g. OAuth)", and its result is `null`.
> Where an obtained token would be stored and how the connector would read it is not defined.

> **Unspecified.** No rule keeps secrets out of `host.log` (`message`, `fields`), out of
> `PROVIDER_ERROR` data (`headers`, `body`) or out of `detail` texts. These are free strings
> chosen by the connector.

## Strict message validation

Both peers validate every message they receive, with the same schemas (`REQUEST_SCHEMAS`,
`NOTIFICATION_SCHEMAS`). The reference peer (`RpcPeer`) applies these rules:

- only JSON objects are messages. An array, and therefore a JSON-RPC batch, is refused
  (`classifyRpcMessage` returns `null`), and so is any object that fails the envelope schemas;
- a received request for a method the peer does not accept is answered with `METHOD_NOT_FOUND`
  (`-32601`). The accepted methods are given by direction (`accepts`), so a connector cannot call
  a host-to-connector method on the host, nor the reverse;
- received request parameters that fail the method's schema are answered with `INVALID_PARAMS`
  (`-32602`), and the handler is not called;
- a received notification that the peer does not accept, or whose parameters fail their schema,
  is a protocol error (`onProtocolError`);
- a received result that fails the method's result schema is a protocol error, and the call is
  rejected;
- outgoing request parameters are validated before sending (an invalid call is rejected locally
  with `INVALID_PARAMS` and nothing is sent), and a handler's result is validated before it is
  returned (an invalid one is replaced by `INTERNAL_ERROR`, `-32603`); outgoing notifications are
  not validated.

The source states that "an invalid message calls `onProtocolError`, and the receiving peer treats
the other one as faulty". The reference peer only reports; what "faulty" leads to (closing the
channel, stopping the process) is the embedder's choice.

Manifests and feeds are read more strictly than messages: `manifestSchema`, `permissionsSchema`
and `catalogSchema` are strict objects, and an unknown field makes the whole document invalid.

> **Known limitation.** Message objects are not strict: an unknown field is dropped silently, not
> refused. This is what makes optional additions compatible (see
> [versioning.md](versioning.md#compatibility-rule)), but it also means that a misspelled
> optional field is lost without an error.

> **Known limitation.** `$/cancelRequest` is accepted only by the connector side
> (`CORE_NOTIFICATIONS`). The reference peer, however, sends `$/cancelRequest` whenever any of its
> own requests is aborted, including a connector's `host.secrets.get`. A host peer that accepts
> `PLUGIN_NOTIFICATIONS` then reports "notification not accepted: $/cancelRequest" as a protocol
> error, that is, as a connector fault.

> **Known limitation.** When two requests with the same `id` are being served at the same time,
> the reference peer keeps only the latest one in its table of requests being served: a
> `$/cancelRequest` for that `id` aborts only the latest, and the end of either request removes the
> entry.

## Size bounds

Most fields of the messages have a bound, listed in [limits.md](limits.md); the exceptions are
listed there too. The bounds that matter most for resource use:

| Content                                           | Bound                 | Symbol                                   |
| ------------------------------------------------- | --------------------- | ---------------------------------------- |
| One image as bytes                                | 25 MiB                | `MOCKUP_LIMITS.imageBytes`               |
| One image as base64 in an `ai.chat` content block | 34,952,538 characters | `PROTOCOL_LIMITS.imageBase64Chars`       |
| Reference images of one image call, combined      | 64 MiB                | `IMAGE_GENERATION_LIMITS.referenceBytes` |
| Images returned by one image call, combined       | 128 MiB               | `IMAGE_GENERATION_LIMITS.resultBytes`    |
| One text field of `ai.chat`                       | 4,194,304 characters  | `PROTOCOL_LIMITS.textChars`              |
| HTML of one mockup screen                         | 5,242,880 characters  | `MOCKUP_LIMITS.htmlChars`                |
| One `catalog.json`                                | 1 MiB                 | `CATALOG_MAX_BYTES`                      |
| One package referenced by a feed                  | 60 MiB                | `CATALOG_PACKAGE_MAX_BYTES`              |
| One file of a package                             | 50 MiB                | inline, `manifestSchema`                 |

What the package guarantees: a value outside its bound fails validation. What it leaves to the
host: cutting off a stream before it is parsed (the source says `catalog.json` is read as a stream
and cut off beyond `CATALOG_MAX_BYTES`), and limiting what the schemas do not bound.

> **Unspecified.** There is no bound on the total size of a message, the number of keys of
> several records, the nesting depth of `tool_use` inputs and tool schemas, the `data` of a
> JSON-RPC error object, the range of plain numbers, or the number and rate of notifications. See [limits.md](limits.md#what-is-not-bounded).

## Address admission and the private-address guard

The feed module judges every URL before the host fetches it. All rules are pure string checks; DNS
resolution is the host's.

`catalogUrlKind(url)` classifies a URL, and returns `null` (refused) unless it is:

- `https`: `https://`, a lowercase DNS-style host name of at least two labels (each 1 to 64
  characters of letters, digits and inner hyphens, one more than DNS allows; see
  [feed.md](feed.md#61-url-forms-catalogurlkind)), an optional port of 1 to 5 digits, and a path
  of safe characters (`A-Z a-z 0-9 . _ ~ % + -` and `/`). No user information, no query, no
  fragment;
- `loopback`: `http://127.0.0.1`, `http://localhost` or `http://[::1]`, with a port, and the same
  path rule;

and in both cases the URL contains no `/../`, no `/./`, and does not end with `/..`.

Two admission functions build on it:

| Function                                      | Used for                                           | Accepts                                                                                                              |
| --------------------------------------------- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `acceptUrl(url, { allowLoopback })`           | The host's own catalog and its packages            | `https`; `loopback` only when `allowLoopback` is true (test setups).                                                 |
| `acceptThirdPartyUrl(url, { allowLoopback })` | A third-party feed, its signature and its packages | `https` whose host name is not refused by `isForbiddenThirdPartyHost`; `loopback` only when `allowLoopback` is true. |

`isForbiddenThirdPartyHost(host)` refuses, without DNS:

- `localhost` and any name ending in `.localhost` (case-insensitive, a trailing dot ignored);
- any literal IPv6 address (a name that starts with `[` or contains `:`);
- a dotted IPv4 address that `isPrivateOrSpecialAddress` classifies as private or special;
- any ambiguous numeric form: a last label made only of digits, or of `0x` and zero or more
  hexadecimal digits, outside a canonical dotted IPv4 address (for example `0177.0.0.1`, `10.1`, `0x7f.1`), because a
  URL parser would read it as an IPv4 address.

`isPrivateOrSpecialAddress(address)` judges a literal address, and is meant also for the addresses
returned by DNS resolution. It returns `true` for:

| Family | Ranges                                                                                                                                                                                                                                   |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| IPv4   | `0.0.0.0/8`, `10.0.0.0/8`, `127.0.0.0/8`, `100.64.0.0/10`, `169.254.0.0/16`, `172.16.0.0/12`, `192.168.0.0/16`, `192.0.0.0/24`, `192.0.2.0/24`, `198.18.0.0/15`, `198.51.100.0/24`, `203.0.113.0/24`, `224.0.0.0` and above              |
| IPv6   | `::`, `::1`, `fc00::/7`, `fe80::/10`, `ff00::/8`, `2001:db8::/32`; an IPv4-mapped (`::ffff:a.b.c.d`), IPv4-compatible (`::a.b.c.d`) or NAT64 (`64:ff9b::`) address whose embedded IPv4 address is special; any IPv6 form it cannot parse |

Brackets and a zone suffix (`%en0`) are accepted. A string that contains no `:` and is not a
canonical dotted IPv4 address returns `false` (for example `example.org` or `127.1`); a string
that contains `:` but does not parse as IPv6 (for example `example.org:443`) returns `true`.

In a third-party feed, `planThirdPartyUpdate` drops every version whose URL fails
`acceptThirdPartyUrl` before planning, so such a version is never offered; a withdrawn version is
kept whatever its URL, so that its withdrawal still takes effect.

What the package guarantees: the URL checks above. What it leaves to the host: resolving the host
name and refusing it when any resolved address is private or special (the source assigns this to
"the host's network layer, before each request"), and every other network behavior.

> **Known limitation.** `acceptUrl`, the rule for the host's own catalog, applies no
> private-address check: `https://10.0.0.1/catalog.json` is accepted. Only third-party URLs go
> through `isForbiddenThirdPartyHost`.

> **Known limitation.** `acceptThirdPartyUrl` accepts a public IPv4 literal as host name
> (`https://93.184.216.34/feed.json`), while it refuses every IPv6 literal.

> **Known limitation.** `isPrivateOrSpecialAddress` does not decode the IPv4 address embedded in
> 6to4 (`2002::/16`) or Teredo (`2001::/32`) addresses: such an address is not classified as
> special even when it embeds a private IPv4 address.

> **Unspecified.** The protocol does not say whether the host follows HTTP redirects when it
> fetches a feed, a signature or a package, nor whether a redirect target goes through the same
> admission rule.

## Signed feeds and key continuity

Connector versions are distributed through feeds in the `catalog.json` format. The source fixes
these properties:

- **Signature over exact bytes.** A feed has a detached Ed25519 signature, computed over and
  verified against the exact bytes of the file before any parsing. The host's own catalog has its
  signature in `catalog.json.sig` (`CATALOG_SIGNATURE_FILE_NAME`); a third-party feed has it at
  `<url>.sig` (`feedSignatureUrl`). `readCatalog` only reads a document that has already been
  verified.
- **Strict schema.** An unknown field makes the feed refused. A new shape goes through a new
  `format`, which older hosts refuse without applying anything.
- **Rollback protection.** `serial` never goes backwards: `judgeCatalog` refuses a feed whose
  `serial` is lower than the last one accepted (`serial_rollback`). The same serial is the same
  feed read again, and is accepted.
- **Freeze protection.** A feed is refused at and after its `expiresAt` (`expired`), so a feed held
  back by a third party stops being used.
- **Integrity of the package.** Each version gives the package `size` and `sha256`; the manifest
  inside the package gives the `sha256` and `size` of every file (`manifestSchema.files`).
- **Withdrawal.** A version marked `withdrawn` is never offered. An installed withdrawn version is
  updated if a newer version serves the host; otherwise the plan goes back to the previous version
  kept on disk, unless the feed withdraws it too, or disables the connector (`planUpdates`).

For a **third-party** connector, the manifest declares its own feed in `updates`
(`updateDeclarationSchema`): an https `url` and the raw Ed25519 public key `publicKey`, 32 bytes in
standard base64 with padding. Then:

- the declaration is read by `readUpdateDeclaration`, which refuses it (`invalid`) when its shape
  is wrong, when its URL fails `acceptThirdPartyUrl` (`url`), or when the connector belongs to the
  reserved publisher `synaplug` (`OFFICIAL_PUBLISHER`, reason `official_publisher`): official
  connectors follow the host's catalog;
- the key is pinned at first installation. `judgeKeyContinuity` accepts an update package that
  declares the same key (its URL may change), refuses one that declares a different key
  (`key_changed`) or an unreadable declaration (`declaration_invalid`), and accepts one that no
  longer declares any: further updates then stop. Only a reinstallation changes the key;
- the feed must list only this connector (`planThirdPartyUpdate`, refusal `feed_scope`): a
  third-party key never updates another connector.

A third-party declaration, as it appears in a manifest (the key is a made-up value):

```json
{
  "updates": {
    "url": "https://example.org/acme.llm/feed.json",
    "publicKey": "ZG9jcy1leGFtcGxlLWtleS1ub3QtZm9yLXVzZS0wMDE="
  }
}
```

and the feed at that address, whose signature is at `https://example.org/acme.llm/feed.json.sig`:

```json
{
  "format": 1,
  "serial": 3,
  "publishedAt": "2026-12-01T00:00:00Z",
  "expiresAt": "2027-03-01T00:00:00Z",
  "plugins": [
    {
      "id": "acme.llm",
      "name": { "en": "Acme LLM" },
      "publisher": { "id": "acme", "name": "Acme" },
      "versions": [
        {
          "version": "1.1.0",
          "protocol": "^1.1.0",
          "families": [{ "family": "ai.chat", "version": 1 }],
          "size": 48213,
          "sha256": "0000000000000000000000000000000000000000000000000000000000000000",
          "url": "https://example.org/acme.llm/acme.llm-1.1.0.synaplug",
          "withdrawn": false
        }
      ]
    }
  ]
}
```

What the package guarantees: the feed schema, the serial, expiry, scope, withdrawal and key
continuity decisions, and the signature URL. What it leaves to the host: fetching its own catalog
within `CATALOG_MAX_BYTES` (no size limit is specified for a third-party feed or a `.sig` file),
verifying the Ed25519 signature over the exact bytes, storing the last accepted `serial` (where it
is kept, and for a third-party feed whether per connector or per feed URL, is not specified; see
[feed.md](feed.md#52-judgecatalog)) and the pinned key per connector, checking the downloaded package
against `size` and `sha256`, verifying the package's own signature, and supplying the address and
key of its own catalog.

> **Unspecified.** The encoding of a `.sig` file (raw 64-byte signature, base64, or another
> container) is not defined in the package.

> **Unspecified.** The format of a signed `.synaplug` package, its signature, and how a host
> verifies it, are not defined in the package. The manifest only gives the hashes and sizes of the
> files.

> **Unspecified.** How a host obtains the key that signs its own catalog, and how that key is
> rotated, is not defined.

> **Known limitation.** `updateDeclarationSchema` accepts any `url` of 1 to 1,024 characters: a
> manifest whose `updates.url` is plain http is valid. The address is refused only when the
> declaration is read with `readUpdateDeclaration`.

> **Known limitation.** A third-party key cannot be rotated through an update: a package that
> declares a new key is refused, and only a reinstallation changes the pinned key.

## Untrusted content from models and providers

The connector relays what a remote service produced. The schemas bound its size, but say nothing
about its safety, and the source assigns its validation to the host:

- **Images.** In `ai.generateImage`, `ai.editImage` and the `design.mockup` methods, image bytes
  travel as `Uint8Array` values, never as strings, capped at 25 MiB each. The source states that
  the host validates all of them before any use: 25 MiB, PNG or JPEG read from the header (the
  `mediaType` announced by the connector is not trusted), 40 megapixels before any decoding,
  decoding and re-encoding. An `image` content block of `ai.chat`, in a message or in a result,
  carries base64 text of at most 34,952,538 characters with a `mediaType` among PNG, JPEG, GIF and
  WebP; the schema checks neither the base64 nor the format, and the source states no host
  validation for it.
- **HTML.** A mockup screen may carry HTML code of up to 5 MiB. The host validates it (size,
  renderable) before writing it.
- **Text and tool calls.** `ai.chat` returns content blocks: text, `tool_use` blocks whose `input`
  is any JSON record, and opaque `provider_state` blocks. These are model output: the host decides
  which tools exist and what a tool call may do.
- **Hints for display.** The text fields of a `mockup.openTurn` result (`notices`, in Markdown,
  `waitingText`, `noRetryText`, `text`) and its `report` and `style` fields are host-rendered
  hints: the host decides whether and how to show them.
- **Provider-specific operations.** The host calls `mockup.extension` only for the names the
  manifest declares (`extension:<name>`), and validates the result against its own schema for that
  operation before any use.
- **Prices and usage.** A connector never makes up usage or a price: an absent value is not zero.
  `estimateChatCost` returns `unknown` when no price is measured, no `pricing` is declared and
  `costPerCall` is not `none`; the host treats that as paid at an unknown price.
- **Refusals.** For image generation, a moderation refusal has no error class of its own: the
  connector returns `PROVIDER_ERROR` with `kind: "INVALID_REQUEST"` and
  `providerCode: "content_policy_violation"`, which, as the source states, the host classifies as
  a policy refusal, with no retry. How a text model's refusal is reported is not specified.

```json
{
  "jsonrpc": "2.0",
  "id": 12,
  "error": {
    "code": -32001,
    "message": "refused by the provider",
    "data": { "kind": "INVALID_REQUEST", "status": 400, "providerCode": "content_policy_violation" }
  }
}
```

What the package guarantees: types and bounds of this content, and that bytes are bytes. What it
leaves to the host: decoding, re-encoding and rendering safely, isolating rendered HTML, and
deciding what model output may trigger.

> **Unspecified.** The protocol does not say how a host must render mockup HTML or Markdown
> notices (for example in an isolated frame, without scripts), only that it validates them first.

> **Unspecified.** `provider_state` blocks are opaque strings: their format, and whether the host
> must send a block back only to the connector and provider that produced it, are not defined.

## Privacy of the host's data

- The `design.mockup` methods identify the host's project by `projectKey`, an opaque key of 16 to
  64 lowercase hexadecimal digits derived by the host, never the project's path.
  `mockup.openTurn` passes the folder's display name and the remote references of existing
  mockups, without the path.
- `deadlineAt` is the host's `Date.now()` value, on the same machine: it reveals no other clock.
- `host.netlog` reports a connector's network calls only when the host asks for it in UI testing
  (`SYNAPLUG_NET_GUARD=loopback`). The source calls this guard "a testing aid, not a defence
  against a malicious connector".

## Summary

| Topic             | Guaranteed by the package                                                                                                  | Left to the host                                                                                        |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Confinement       | Declaration shape, path and variable refusals, computed level, consent decisions                                           | Starting the process with the flags, emptying the environment, resolving paths, data folder, consent UI |
| Secrets           | No secret field in the connection view; typed and bounded secret methods                                                   | Storage, access rule, `HOST_REFUSED`                                                                    |
| Messages          | Schemas for every message; reference peer that validates what it receives, the requests it sends and its handlers' results | Reacting to a faulty peer                                                                               |
| Sizes             | A bound on most fields (see limits.md for the exceptions)                                                                  | Stream cut-offs; what is not bounded                                                                    |
| Addresses         | URL classification, third-party admission, private-address classification                                                  | DNS resolution and its check, redirects                                                                 |
| Feeds             | Schema, serial, expiry, scope, withdrawal, key continuity, signature URL                                                   | Signature verification, stored state, package hash and signature                                        |
| Untrusted content | Types and bounds                                                                                                           | Image validation, HTML and Markdown rendering, tool execution                                           |
