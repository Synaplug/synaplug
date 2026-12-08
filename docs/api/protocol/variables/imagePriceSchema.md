[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / imagePriceSchema

# Variable: imagePriceSchema

> `const` **imagePriceSchema**: `ZodObject`\<\{ `quality`: `ZodOptional`\<`ZodString`\>; `size`: `ZodString`; `usd`: `ZodNumber`; \}, `$strip`\>

The price of one image, by size and quality (quality absent: the only one this model has).

The declared price is never made up: an absent `priceUsd` in the capability
means an unknown price, not zero.
