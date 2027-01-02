# dsh-hazplan-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

> **P0 法规时效预警（2026-05-01）**：《中华人民共和国危险化学品安全法》（主席令第 64 号）已于 2026-05-01 施行，原《危险化学品安全管理条例》已废止，使用前请核对新法配套细则。

<!-- automd:npm-downloads -->
> npm 累计下载量：**6,079**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-hazplan-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-hazplan-check` 是一款面向工艺安全与 HAZOP 分析组的 DeepSeek Harness（DSH）纯本地只读核查插件。插件读取 JSON 或 YAML 格式的 HAZOP 分析工作表（支持中英文列名），依据随包规则库 `rules/hazplan-check.yaml`（`HZ-001`–`HZ-007`）逐行核对必填栏目、节点留痕、引导词词表、工艺要素来源、本机构风险档位、表头分析对象及「偏差 = 工艺参数 × 引导词」推导一致性，输出精确到行与栏的复核差异清单。

![dsh-hazplan-check 工具卡片截图](docs/assets/dsh-hazplan-check-tool-card-2026-12-14.png)

## 快速上手

1. 安装插件：

```sh
dsh plugin --profile <name> add dsh-hazplan-check
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/HZ-001-unsafe.json`，零准备直接可测)*


2. 在 profile patch 中启用插件（可选配置本机构风险档位与自定义引导词）：

```yaml
- insert:
    - id: dsh-hazplan-check
      name: dsh-hazplan-check
      config:
        riskLevels: [高, 中, 低]
        guideWords: [无, 多, 少, 伴随, 部分, 相反, 异常]
```

3. 验证插件已加载，并用仓库自带样例运行一次（需先执行 `pnpm run build` 生成 `lib/`）：

```sh
# macOS / Linux
dsh --profile <name> --dump-config | grep 'dsh-hazplan-check'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-hazplan-check'
node samples/quickstart/run.mjs
```

**首跑对话示例**：*「用 `dsh-hazplan-check` 核验我的 HAZOP / 危险源排查计划表，列出引导词与风险档位异常项。」*

样例输出摘要为 `hazplan_check: 1 issue(s) — error 0, warn 1, info 0` 与 `skipped: 1`（对应 `samples/quickstart/expected/result.json`）。卸载请执行 `dsh plugin --profile <name> remove dsh-hazplan-check`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **七条规则覆盖 HAZOP 工作表结构与推导**：核对单项问题与原因必填（`HZ-001`）、节点留痕（`HZ-002`）、标准表 1/表 2 或自定义引导词（`HZ-003`）、工艺要素识别（`HZ-004`）、本机构风险档位（`HZ-005`）、表头分析对象（`HZ-006`）与偏差组合推导一致性（`HZ-007`）。
- **偏差组合智能归一**：`HZ-007` 自动忽略空白与常见连接符（`+`、`、`、`/`、`-`、`—`、`的`、`：`）并兼容两种语序，快速暴露复制粘贴串行错误。
- **中英文列名兼容**：大小写不敏感并忽略空格、下划线与连字符（如 `Guide Word`、`guide_word`、`guideword`），可直接处理商业 HAZOP 工具导出的工作表。
- **透明的未执行与只读保障**：缺列或未配置风险档位时规则自动进入 `skipped`；不联网、不调用模型、不改原件，并附带非致命解析提示 `warnings`。

## 工作原理

工作表经 `parseMaterial()` 转换为 `WorksheetInput` 后，逐行对照 6 条行级规则与 1 条表头规则（`HZ-006`）执行纯函数匹配，结果汇入 `buildView()` 分别产出 `issues[]` 与 `skipped[]`。

![dsh-hazplan-check 核对矩阵与流程](docs/assets/dsh-hazplan-check-flow-v5-light.svg)

## 命令、工具与界面

- **工具**：`hazplan_check`（支持 `native` 与 `ptc` 模式，批量核对多份工作表建议采用 `ptc`；完整参数与规则表见 [配置与规则参考](docs/configuration.md)）。
- **界面**：不注册额外客户端 slot、命令或 HTTP 路由，核对结果直接通过 DSH 宿主工具结果卡展示。

## 配置

全部 7 个插件配置键（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`riskLevels`、`guideWords`、`timeoutMs`）与 4 个规则级参数详见 [docs/configuration.md](docs/configuration.md)。

```yaml
- insert:
    - id: dsh-hazplan-check
      name: dsh-hazplan-check
      config:
        onlyRules: [HZ-001, HZ-002, HZ-003, HZ-007]
        riskLevels: [高, 中, 低]
```

## 安全边界、权限与已知限制

- **运行权限**：纯本地只读 ESM 插件，`network: false`、`writes: []`，仅读取用户指定的工作表材料，不外发、不调用模型、不修改原件。
- **工艺判断边界**：仅核对工作表栏目齐备性与字面组合一致性，不判断节点划分粒度是否合理、风险定级是否准确、偏差在工艺上是否成立或安全措施是否充分。
- **表头与自定义清单说明**：风险档位（`HZ-005`）出厂为空，未配置时进入 `skipped`；无表头工作表可通过规则级 `requireHeader: false` 关闭 `HZ-006`。

## 兼容性

- **宿主与运行时**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）、Node.js `^24.22.3 || >=26.13.1`、包管理器 `pnpm@11.28.5`。
- **变更记录**：版本更新与兼容说明见 [CHANGELOG.md](CHANGELOG.md)。

## 扩展与进阶

- **按企业风险矩阵与自定义引导词扩展**：无需修改源码，在配置中传入 `riskLevels` 与分析前已存档的 `guideWords`，或复制 `rules/hazplan-check.yaml` 并调整 `HZ-001` `requiredFields` 后通过 `rulesFile` 加载。
- **批量工作表核查**：配合 DSH 的 `ptc` 模式与 `timeoutMs` 预算，可在单次会话内批量核对多装置 HAZOP 分析表。

## FAQ

**`偏差` 写「无流量」而 `工艺参数` 是「温度」、`引导词` 是「无」，能查出来吗？**
能。`HZ-007` 在三列均存在时核对 `偏差` 是否包含 `工艺参数` 与 `引导词` 的组合，不符即报出该行，常用于发现复制粘贴串行。

**未配置风险档位时，`HZ-005` 会默认放行吗？**
不会。标准未统一规定风险刻度，`riskLevels` 为空时 `HZ-005` 会明确进入 `skipped`，不会静默通过。

**表里用了自定义引导词「相逆」为何被提示？**
国标表 1/表 2 使用「相反」而非「相逆」。若分析前已定义并存档自定义引导词，请将其加入 `guideWords` 配置即可不再提示。

## 生态与互操作

本插件属于 [PerryLink](https://github.com/PerryLink) 维护的 DeepSeek Harness 插件家族，可与 `dsh-hazchem-check`、`dsh-hidden-risk-map`、`dsh-emergency-plan` 组成工艺安全核查链路。完整 99 个插件清单与状态见 [PerryLink 插件家族目录](docs/family.md)。

## 开发与许可证

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依次执行类型检查、单元测试、引文守卫（`check:citations`）、README 同步校验、自包含校验与锁文件检查。本项目采用 [Apache-2.0](LICENSE) 许可证。

<!-- automd:footer -->
<!-- /automd:footer -->
