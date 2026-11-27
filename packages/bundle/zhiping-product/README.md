---
description: "Product overlay that installs the Zhiping AI brand and turns off the upstream artwork."
kind: "package-bundle"
---

# @deepseek-ai/dsh-zhiping-product

English | [中文](README.zh.md)

## Summary

`dsh-zhiping-product` is the last layer of the Web and Desktop profile. It turns off the upstream brand plugin and inserts the Zhiping AI sidebar and home mark. It adds no tools, prompts, or model requests. The plugin manager hides it, so a person cannot switch the product identity off from the Plugins page.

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

The shipped Web profile template already lists this bundle after `@deepseek-ai/dsh-web-app`. A new `dsh web` profile and a new Desktop profile pick it up from that template. An existing profile that still lists only the upstream pair is rewritten to the template the next time that profile opens, when the list matches that pair exactly. A profile that has added or removed bundles is left alone.

### Keeping upstream merges small

Leave `@deepseek-ai/*` package names unchanged. This bundle and `@deepseek-ai/dsh-client-ui-brand-zhiping` are the additive brand. Upstream merges should only conflict on the template line, the CLI dependency, and the icon files.

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

`cordis.patch.yml` disables row `ui-brand-official` and inserts row `ui-brand-zhiping`. The client package is a direct dependency so the patch resolves inside this bundle and the packaged CLI carries it. The node module exports nothing.

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

- [ui-brand-zhiping](../../client/ui-brand-zhiping/README.md) — the browser occupants this bundle inserts.
- [official bundles](../../util/official-bundles/README.md) — where the Web template lists this layer.

-----

<a id="model-experience"></a>
## Model Experience

None, as the package only selects browser presentation; nothing here reaches a model request.

#### KV Cache effect

None; this package neither assembles nor sends a provider request.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>


These limits define the overlay.

- **Exact list only** — a profile whose bundle list is not the previous upstream pair is not rewritten.
- **Hidden from the plugin manager** — the product identity is not a Plugins-page toggle.
- **No extra plugins** — shipping another plugin still means adding that bundle to the template or to the optional list, plus a CLI dependency.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
