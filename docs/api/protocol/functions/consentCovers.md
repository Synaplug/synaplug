[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / consentCovers

# Function: consentCovers()

> **consentCovers**(`granted`, `declared`): `boolean`

True if the consent given covers everything declared: nothing new, no widened access.

A new permission or a widened access requires consent again; a narrower
declaration (`read` where `read-write` was granted, or fewer items) does
not. Paths are compared as exact strings, with no normalization and no
containment: a grant for `~/a` covers neither `~/a/b` nor `~/a/`.

## Parameters

### granted

[`ConsentScope`](../interfaces/ConsentScope.md) \| `null`

The scope the user consented to, or `null` when no consent
  was given.

### declared

[`ConsentScope`](../interfaces/ConsentScope.md)

The scope of the declaration to check, for example that
  of an updated version of the connector.

## Returns

`boolean`

In this order: `true` when `declared` is empty (even if `granted`
  is `null`); `false` when `granted` is `null`; `false` when a file of
  `declared` has no item with the same `path` in `granted`, or is declared
  `read-write` while `granted` has it `read`; `false` when a process or a
  variable of `declared` is not in `granted`; `true` otherwise.
