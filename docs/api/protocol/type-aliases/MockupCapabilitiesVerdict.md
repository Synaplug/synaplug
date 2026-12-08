[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / MockupCapabilitiesVerdict

# Type Alias: MockupCapabilitiesVerdict

> **MockupCapabilitiesVerdict** = \{ `capabilities`: [`MockupCapabilities`](../interfaces/MockupCapabilities.md); `ok`: `true`; \} \| \{ `ok`: `false`; `reason`: `string`; \}

The verdict of [mockupCapabilitiesOf](../functions/mockupCapabilitiesOf.md): the capabilities read, or the
reason of the first refusal met.
