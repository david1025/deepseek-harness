---
description: "侧栏与空白首页上的智评 AI 标志和名称。"
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-brand-zhiping

[English](README.md) | 中文

## 概述

本包在侧栏绘制智评 AI 标志和名称，并用同一标志替换空白首页上的鱼形回退。产品覆盖层选用它。它不增加模型请求。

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

Web 配置模板通过 `@deepseek-ai/dsh-zhiping-product` 加载本插件。该覆盖层关闭上游品牌行并注册这一行。希望默认显示这套图形的部署把该 bundle 留在配置里。去掉该 bundle 后，界面回到外壳回退。

### 槽位

本插件在每一种客户端构建 profile 上占据 `sidebar.brand.mark`、`sidebar.brand.name` 和 `conversation.hero.brand.mark`。它不绘制首页背景。窗口标题仍由 `DSH_CLIENT_TITLE` 决定。

-----

<a id="understand-the-implementation"></a>
## 理解实现

<details>
<summary>实现内部细节——点击展开</summary>

侧栏上的两个填充作为同一组、感知声明的注册安装。嵌套的 `ctx.slots.inject()` 等待两个侧栏声明，任一声明收起时同时撤回两个填充，避免品牌只出现一半。首页标志等待自己的声明。图形放在 `src/client/assets/`，经客户端资源路由提供。Node 一侧是空的 Loader 席位。

</details>

-----

<a id="further-exploration"></a>
## 进一步探索

品牌表面不够用时读这些页面。

- [ui-sidebar](../ui-sidebar/README.zh.md) — 声明 `sidebar.brand.mark` 和 `sidebar.brand.name`。
- [ui-conversation](../ui-conversation/README.zh.md) — 声明 `conversation.hero.brand.mark`。
- [zhiping-product](../../bundle/zhiping-product/README.zh.md) — 选用本插件的配置 bundle。

-----

<a id="model-experience"></a>
## 模型体验

无，因为本包只贡献浏览器呈现；这里没有任何内容进入模型请求。

#### KV Cache 影响

无；本包既不组装也不发送提供方请求。

## 已知限制与延期工作

<a id="known-limitations-and-deferred-work"></a>


这些限制界定了这套品牌的供给方式。

- **只有一组填充**——另一种身份属于占据相同 slot 的另一个包。
- **名称跟随操作系统主题**——名称是图片，应用内主题与操作系统主题不一致时不会重新着色。
- **浏览器标题独立**——`DSH_CLIENT_TITLE` 在构建时选择标题文本。

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者的工作上下文——点击展开</summary>

无。

</details>
