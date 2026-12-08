[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / catalogUrlKind

# Function: catalogUrlKind()

> **catalogUrlKind**(`url`): `"loopback"` \| `"https"` \| `null`

The kind of a catalog URL: `https`, `loopback` (http on the loopback
interface), or `null` (refused).

Refused when the URL contains `/../` or `/./`, or ends with `/..`.
Otherwise:
- `https`: `https://`, then a host name of at least two dot-separated
  labels, each of 1 to 64 lowercase letters, digits and inner hyphens,
  starting and ending with a letter or digit; an optional `:` and 1 to 5
  digits; then a path that starts with `/`, made of non-empty segments of
  `[A-Za-z0-9._~%+-]` (the last segment may be empty);
- `loopback`: `http://`, then `127.0.0.1`, `localhost` or `[::1]`, a
  mandatory `:` and 1 to 5 digits, then a path of the same form.

As a consequence a query, a fragment, user information, uppercase letters
in the host name, a single-label host, a trailing dot, an empty segment, a
missing path or another scheme are refused. The port is not range-checked.

## Parameters

### url

`string`

The URL to classify.

## Returns

`"loopback"` \| `"https"` \| `null`

`'https'`, `'loopback'`, or `null` when the URL is refused.
