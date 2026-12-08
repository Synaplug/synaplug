[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / isoInstantMs

# Function: isoInstantMs()

> **isoInstantMs**(`text`): `number` \| `null`

Milliseconds since the epoch of an instant `YYYY-MM-DDTHH:MM:SS(.mmm)Z`, or
`null`. Reads the text without a clock, using the "days from civil"
algorithm over the Gregorian calendar.

An accepted instant matches `YYYY-MM-DDTHH:MM:SSZ` or
`YYYY-MM-DDTHH:MM:SS.fZ` with 1 to 3 fractional digits (`T` and `Z`
uppercase, no offset other than `Z`), with a four-digit year, a month from
1 to 12, a day that exists in that month (29 February only in leap years),
an hour from 0 to 23, and minutes and seconds from 0 to 59 (no leap second).
For accepted instants the result equals what `Date.parse` returns for the
same text.

## Parameters

### text

`string`

The instant, as written in `publishedAt` or `expiresAt`.

## Returns

`number` \| `null`

Milliseconds since 1970-01-01T00:00:00Z, or `null` when the text
  does not match the form above or names a date or time that does not exist.
