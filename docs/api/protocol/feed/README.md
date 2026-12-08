[@synaplug/protocol](../../README.md) / @synaplug/protocol/feed

# @synaplug/protocol/feed

Synaplug update feeds: the signed `catalog.json` format and its reading
rules, and third-party updates declared by a manifest's `updates` field.
A pure module, like the main entry point it builds on.

## Interfaces

- [CatalogOffer](interfaces/CatalogOffer.md)
- [CatalogProduct](interfaces/CatalogProduct.md)
- [InstalledForUpdate](interfaces/InstalledForUpdate.md)
- [PlanInput](interfaces/PlanInput.md)

## Type Aliases

- [CatalogPlugin](type-aliases/CatalogPlugin.md)
- [CatalogReading](type-aliases/CatalogReading.md)
- [CatalogRefusal](type-aliases/CatalogRefusal.md)
- [CatalogVersion](type-aliases/CatalogVersion.md)
- [DeclarationReading](type-aliases/DeclarationReading.md)
- [FeedScopeRefusal](type-aliases/FeedScopeRefusal.md)
- [KeyContinuity](type-aliases/KeyContinuity.md)
- [PluginCatalog](type-aliases/PluginCatalog.md)
- [UpdateAction](type-aliases/UpdateAction.md)
- [UpdateDeclaration](type-aliases/UpdateDeclaration.md)
- [UpdatePlan](type-aliases/UpdatePlan.md)
- [WithdrawnFallback](type-aliases/WithdrawnFallback.md)

## Variables

- [CATALOG\_FILE\_NAME](variables/CATALOG_FILE_NAME.md)
- [CATALOG\_FORMAT](variables/CATALOG_FORMAT.md)
- [CATALOG\_MAX\_BYTES](variables/CATALOG_MAX_BYTES.md)
- [CATALOG\_PACKAGE\_MAX\_BYTES](variables/CATALOG_PACKAGE_MAX_BYTES.md)
- [CATALOG\_SIGNATURE\_FILE\_NAME](variables/CATALOG_SIGNATURE_FILE_NAME.md)
- [CATALOG\_VALIDITY\_DAYS](variables/CATALOG_VALIDITY_DAYS.md)
- [catalogPluginSchema](variables/catalogPluginSchema.md)
- [catalogSchema](variables/catalogSchema.md)
- [catalogVersionSchema](variables/catalogVersionSchema.md)

## Functions

- [acceptThirdPartyUrl](functions/acceptThirdPartyUrl.md)
- [acceptUrl](functions/acceptUrl.md)
- [catalogUrlKind](functions/catalogUrlKind.md)
- [feedSignatureUrl](functions/feedSignatureUrl.md)
- [installableOffers](functions/installableOffers.md)
- [isForbiddenThirdPartyHost](functions/isForbiddenThirdPartyHost.md)
- [isoInstantMs](functions/isoInstantMs.md)
- [isPrivateOrSpecialAddress](functions/isPrivateOrSpecialAddress.md)
- [isWithdrawnInCatalog](functions/isWithdrawnInCatalog.md)
- [judgeCatalog](functions/judgeCatalog.md)
- [judgeKeyContinuity](functions/judgeKeyContinuity.md)
- [planThirdPartyUpdate](functions/planThirdPartyUpdate.md)
- [planUpdates](functions/planUpdates.md)
- [readCatalog](functions/readCatalog.md)
- [readUpdateDeclaration](functions/readUpdateDeclaration.md)
- [servesProduct](functions/servesProduct.md)
