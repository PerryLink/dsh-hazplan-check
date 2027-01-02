# dsh-hazplan-check 截图分镜（Screenshot Storyboard）

用于维护 DSH Desktop 市场展示素材与回归校验，所有截图均基于脱敏样例 `samples/quickstart/input/HZ-001-unsafe.json`。

## 镜头 1：工具结果卡总览（现有主图）

- **素材路径**：`docs/assets/dsh-hazplan-check-tool-card-2026-12-14.png`
- **展示重点**：`hazplan_check` 单次执行后的结构化结果卡，清晰呈现 `1 issue(s) — error 0, warn 1, info 0`、`skipped: 1` 及行号/栏目定位。

## 镜头 2：核对矩阵与流程示意

- **素材路径**：`docs/assets/dsh-hazplan-check-flow-v5-light.svg`
- **展示重点**：`parseMaterial()` → 6 条行级规则 + `HZ-006` 表头规则 → `buildView()` 输出 `issues[]` 与 `skipped[]` 的纯本地只读数据流。

## 镜头 3：快速上手演示（Quickstart）

- **素材路径**：`docs/assets/quickstart.png`
- **触发提示词**：`用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。`
- **脱敏要求**：仅使用随包样例数据，不含任何真实装置名称、人员姓名或企业敏感工艺参数；需保持 P0 法规时效预警（2026-05-01）口径一致。
