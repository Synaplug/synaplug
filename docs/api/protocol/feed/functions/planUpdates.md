[@synaplug/protocol](../../../README.md) / [@synaplug/protocol/feed](../README.md) / planUpdates

# Function: planUpdates()

> **planUpdates**(`input`): [`UpdatePlan`](../type-aliases/UpdatePlan.md)

The update plan for the installed connectors this catalog covers: for each
one, the highest version STRICTLY greater than the installed one, not
withdrawn, that serves this product; if the installed version is withdrawn
and no update exists, the previous version kept on disk (unless the
catalog withdraws it too), otherwise disabling. A connector absent from
the catalog is left untouched. An expired catalog, or one whose `serial`
went backwards, decides nothing.

The best update is the first version, in the newest-first order of
[installableOffers](installableOffers.md), that is strictly newer than the installed one
(prerelease ignored); its URL passes [acceptUrl](acceptUrl.md). The installed
version is withdrawn when the catalog lists that exact version string with
`withdrawn: true`. The previous version is safe when it is not `null`,
differs from the installed version and is not marked withdrawn; a previous
version the catalog does not list counts as safe, and it is checked neither
against the product nor against [acceptUrl](acceptUrl.md). When an update exists
and the installed version is withdrawn, the fallback goes in `ifFails`.

## Parameters

### input

[`PlanInput`](../interfaces/PlanInput.md)

The catalog, the host product, the installed connectors, the
  current time, the last accepted serial, and whether loopback is allowed.

## Returns

[`UpdatePlan`](../type-aliases/UpdatePlan.md)

`{ kind: 'refused', reason }` when [judgeCatalog](judgeCatalog.md) refuses the
  catalog; otherwise `{ kind: 'ok', serial, actions }`.
