# Chinese Document Style for DeepSeek Harness

[![Tests](https://github.com/GitHubZGJ/dsh-chinese-document-style/actions/workflows/test.yml/badge.svg)](https://github.com/GitHubZGJ/dsh-chinese-document-style/actions/workflows/test.yml)
[![License: CC0-1.0](https://img.shields.io/badge/license-CC0--1.0-blue.svg)](LICENSE.md)

把公共领域的中文技术文档写作规范封装为 DeepSeek Harness 全局 Skill。插件只注册一个轻量 provider，模型按需读取完整参考文档。

## 功能

- 提供 `chinese-document-style` Skill，支持模型自动调用和用户显式调用。
- 覆盖标题、文本、段落、数值、标点、文档体系与引用规范。
- 将七份原始规范保存在 `skills/chinese-document-style/references/`，正文仅在需要时加载。
- 提供中英文插件详情和原创 SVG 图标。
- 不修改 Agent 预设，不覆盖项目或用户的同名规则。
- 无第三方运行时依赖。

## 安装

1. 从 [最新 Release](https://github.com/GitHubZGJ/dsh-chinese-document-style/releases/latest) 下载 ZIP 安装包。
2. 将 ZIP 作为本地 DSH bundle 安装并启用。
3. 在支持 Skill 的 Agent 会话中输入：

```text
请使用 chinese-document-style 审查这篇文档。
```

也可以直接提出“按中文技术文档规范润色这段文字”，由模型根据描述自动选择。

## 兼容性

- 插件运行代码仅使用 Node.js 内置模块，要求 Node.js `>=20.0.0`；DSH `0.2.1-rc.2` 及更新版本自身需要 Node.js 24。
- 已对照 DSH `0.1.7-rc.2`、`0.2.0-rc.2`、`0.2.1-rc.5`、`0.2.2-alpha.2`、`0.2.2-rc.5` 和 `0.2.3-alpha.4` 的 Skill Provider 与 Bundle 清单实现；所需的注册、locator、rank 和嵌套清单接口一致。
- 当前宿主 `0.2.2-rc.5` 上完成源码核对；未逐版本启动完整宿主做集成测试，未来版本仍需复核。

## 项目结构

```text
├── index.js                         # 全局 Skill provider
├── cordis.patch.yml                 # DSH bundle 配置
├── locale/                          # 插件中英文详情
├── skills/chinese-document-style/
│   ├── SKILL.md                     # 触发说明、工作流与核心检查项
│   └── references/                  # 七份完整原始规范
└── tests/plugin.test.js             # 注册、元数据与资源测试
```

## 开发验证

需要 Node.js 20 或更高版本，无需安装第三方依赖。

```sh
node --test tests/plugin.test.js
npm pack --dry-run
```

## 来源与许可

规范来源：[ruanyf/document-style-guide](https://github.com/ruanyf/document-style-guide)。原仓库声明为公共领域。

本适配插件的代码、图标和文档同样以 [CC0-1.0](LICENSE.md) 提供。
