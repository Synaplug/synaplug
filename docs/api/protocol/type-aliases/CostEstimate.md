[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / CostEstimate

# Type Alias: CostEstimate

> **CostEstimate** = \{ `kind`: `"measured"`; `usd`: `number`; \} \| \{ `kind`: `"estimated"`; `usd`: `number`; \} \| \{ `kind`: `"free"`; \} \| \{ `kind`: `"unknown"`; \}

The cost of one call, as [estimateChatCost](../functions/estimateChatCost.md) gives it:
- `measured`: the connector reported the price (`usd`, from `priceUsd`);
- `estimated`: computed from the declared `pricing` (`usd`, not rounded);
- `free`: the model has no per-call cost (`costPerCall: 'none'`);
- `unknown`: no measured price, no `costPerCall: 'none'` and no declared
  `pricing`; the host treats the call as paid at an unknown price.

Every amount is in US dollars.
