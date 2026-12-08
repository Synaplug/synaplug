[@synaplug/protocol](../../README.md) / [@synaplug/protocol](../README.md) / AI\_CHAT\_IMAGE\_FEATURES

# Variable: AI\_CHAT\_IMAGE\_FEATURES

> `const` **AI\_CHAT\_IMAGE\_FEATURES**: `object`

The `ai.chat` features that enable the two methods.

A connector lists them in the `features` of its `ai.chat` capability
declaration: the host calls `ai.generateImage` only on a connector that
declares `image-generation`, and `ai.editImage` only on one that declares
`image-edit`. The package exports no function that reads these features.

## Type Declaration

### edit

> `readonly` **edit**: `"image-edit"` = `'image-edit'`

`image-edit`: enables `ai.editImage`; editing also requires
`supportsEdit: true` on the model.

### generation

> `readonly` **generation**: `"image-generation"` = `'image-generation'`

`image-generation`: enables `ai.generateImage`.
