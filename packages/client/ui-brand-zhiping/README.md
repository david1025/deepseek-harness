---
description: "Zhiping AI mark and name for the sidebar and the blank home."
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-brand-zhiping

English | [中文](README.zh.md)

## Summary

This package paints the Zhiping AI mark and name in the sidebar and replaces the blank-home fish with the same mark. The product overlay selects it. It adds no model requests.

## Table of Contents

- [Use this package](#use-this-package)
- [Understand the implementation](#understand-the-implementation)
- [Further Exploration](#further-exploration)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

-----

<a id="use-this-package"></a>
## Use this package

The Web profile template loads this plugin through `@deepseek-ai/dsh-zhiping-product`. That overlay turns off the upstream brand row and registers this one. A deployment that wants the artwork on by default keeps that bundle in the profile. Removing the bundle restores the shell fallbacks.

### Slots

The plugin occupies `sidebar.brand.mark`, `sidebar.brand.name`, and `conversation.hero.brand.mark` on every client build profile. It does not paint a home background. The window title stays on `DSH_CLIENT_TITLE`.

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

The sidebar occupants install as one declaration-aware registration set. Nested `ctx.slots.inject()` calls wait on both sidebar declarations, withdraw both occupants when either declaration collapses, and leave no partial brand mix. The hero mark waits on its own declaration. Artwork lives in `src/client/assets/` and is served through the client asset route. The node half is an empty Loader seat.

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

Read these pages when the brand surface is not enough.

- [ui-sidebar](../ui-sidebar/README.md) — declares `sidebar.brand.mark` and `sidebar.brand.name`.
- [ui-conversation](../ui-conversation/README.md) — declares `conversation.hero.brand.mark`.
- [zhiping-product](../../bundle/zhiping-product/README.md) — the profile bundle that selects this plugin.

-----

<a id="model-experience"></a>
## Model Experience

None, as the package contributes browser presentation only; nothing here reaches a model request.

#### KV Cache effect

None; this package neither assembles nor sends a provider request.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>


These limits define how this brand is supplied.

- **One occupant set** — another identity belongs in another package on the same slots.
- **The name follows the operating-system theme** — the name artwork is an image, so an in-app theme that differs from the OS theme does not recolor it.
- **The browser title is independent** — `DSH_CLIENT_TITLE` selects title text at build time.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
