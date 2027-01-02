# HAZOP Worksheet Check (dsh-hazplan-check)

An offline, read-only DeepSeek Harness plugin for process-safety engineers and HAZOP study teams. It reads JSON or YAML HAZOP worksheets (supporting Chinese and English column headers) and evaluates `HZ-001`–`HZ-007` row by row for required columns, node traceability, guide-word vocabularies, process elements, organization risk levels, study subject headers, and literal parameter + guide-word deviation consistency.

> **P0 Regulatory Freshness Notice (2026-05-01)**: The *Hazardous Chemicals Safety Law of the PRC* (Presidential Order No. 64) took effect on 2026-05-01, replacing the former *Regulations on the Safety Management of Hazardous Chemicals*. Verify applicable implementing rules before use.

## When to Use

- Post-workshop QA of HAZOP sheets for required columns, node IDs, and cause fields.
- Catching copy-paste row slips across commercial HAZOP exports (e.g., parameter = Temperature, guide word = No, but deviation = No Flow).
- Enforcing organization-specific `riskLevels` and pre-declared `guideWords` consistently across units.

## 30-Second Quick Start

```sh
dsh plugin --profile <name> add dsh-hazplan-check
```

Send this prompt right after install:

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

Bundled sample: `samples/quickstart/input/HZ-001-unsafe.json`. Expected summary: `hazplan_check: 1 issue(s) — error 0, warn 1, info 0` and `skipped: 1`.

## Core Capabilities

- **7 worksheet & derivation rules**: `HZ-001` (required issue/cause), `HZ-002` (node traceability), `HZ-003` (standard Table 1/2 or custom guide words), `HZ-004` (process element), `HZ-005` (organization risk tiers), `HZ-006` (header study subject), and `HZ-007` (deviation derivation).
- **Normalized deviation matching**: Ignores whitespace and connectors (`+`, `、`, `/`, `-`, `—`, `的`, `：`) in either word order.
- **Bilingual headers**: Case-insensitive matching ignoring spaces, underscores, and hyphens.
- **Offline & read-only**: `network: false`, `writes: []`; missing columns or unconfigured `riskLevels` explicitly appear in `skipped`.

## Configuration

All 7 plugin keys (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `riskLevels`, `guideWords`, `timeoutMs`) are documented in [docs/configuration.md](configuration.md).

## Scope & Boundary

Checks worksheet completeness and literal derivation consistency only. It does not judge node granularity, risk-rating accuracy, process validity of a deviation, or safeguard adequacy.
