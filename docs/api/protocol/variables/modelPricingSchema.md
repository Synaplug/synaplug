[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / modelPricingSchema

# Variable: modelPricingSchema

> `const` **modelPricingSchema**: `ZodObject`\<\{ `cachedInputPerMTokUsd`: `ZodOptional`\<`ZodNumber`\>; `cacheWritePerMTokUsd`: `ZodOptional`\<`ZodNumber`\>; `inputPerMTokUsd`: `ZodNumber`; `outputPerMTokUsd`: `ZodNumber`; \}, `$strip`\>

Protocol 1.1: the price of a text model, in US dollars per million tokens, as
declared by the connector. An ESTIMATE before the call (for the host's
budget), never a contract: the observed price (`usage.priceUsd`) takes
precedence. Some providers bill cache writes separately.

Every price is a number from 0 to 100,000. [estimateChatCost](../functions/estimateChatCost.md) is the
reference reading of it.
