---
description: "安装智评 AI 品牌并关闭上游图形的产品覆盖层。"
kind: "package-bundle"
---

# @deepseek-ai/dsh-zhiping-product

[English](README.md) | 中文

## 概述

`dsh-zhiping-product` 是 Web 与 Desktop 配置的最后一层。它关闭上游品牌插件，并插入智评 AI 的侧栏和首页标志。它不增加工具、提示词或模型请求。插件管理器隐藏它，因此不能在插件页关掉这套产品身份。

## 目录

- [使用本包](#use-this-package)
- [理解实现](#understand-the-implementation)
- [进一步探索](#further-exploration)
- [模型体验](#model-experience)
- [已知限制与延期工作](#known-limitations-and-deferred-work)
- [开发备注](#dev-note)

-----

<a id="use-this-package"></a>
## 使用本包

随产品提供的 Web 配置模板已经把这个 bundle 列在 `@deepseek-ai/dsh-web-app` 之后。新建的 `dsh web` 配置和新建的 Desktop 配置会从该模板带上它。仍只列出上游那一对 bundle 的已有配置，会在下次打开时被改写成模板；列表必须完全一致。已经增删过 bundle 的配置保持原样。

### 让上游合并保持很小

不要改 `@deepseek-ai/*` 包名。本 bundle 和 `@deepseek-ai/dsh-client-ui-brand-zhiping` 是追加的品牌层。和上游合并时，冲突应只落在模板那一行、CLI 依赖和图标文件上。

-----

<a id="understand-the-implementation"></a>
## 理解实现

<details>
<summary>实现内部细节——点击展开</summary>

`cordis.patch.yml` 禁用行 `ui-brand-official`，并插入行 `ui-brand-zhiping`。客户端包是直接依赖，因此补丁在本 bundle 内可解析，打包后的 CLI 也会带上它。Node 模块不导出运行时 API。

</details>

-----

<a id="further-exploration"></a>
## 进一步探索

- [ui-brand-zhiping](../../client/ui-brand-zhiping/README.zh.md) — 本 bundle 插入的浏览器填充。
- [official bundles](../../util/official-bundles/README.zh.md) — Web 模板列出这一层的位置。

-----

<a id="model-experience"></a>
## 模型体验

无，因为本包只选择浏览器呈现；这里没有任何内容进入模型请求。

#### KV Cache 影响

无；本包既不组装也不发送提供方请求。

## 已知限制与延期工作

<a id="known-limitations-and-deferred-work"></a>


这些限制界定了这层覆盖。

- **只认完全一致的列表**——bundle 列表不是先前那对上游组合时，不会被改写。
- **对插件管理器隐藏**——产品身份不是插件页上的开关。
- **不附带其他插件**——再内置一个插件，仍要把那个 bundle 放进模板或可选列表，并加上 CLI 依赖。

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者的工作上下文——点击展开</summary>

无。

</details>
