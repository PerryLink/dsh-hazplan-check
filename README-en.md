# dsh-hazplan-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` default PTC mode) · Node `^24.22.3 || >=26.13.1` · Offline read-only local plugin
<!-- /automd:compat -->

> **P0 Regulatory Freshness Notice (2026-05-01)**: The *Hazardous Chemicals Safety Law of the PRC* (Presidential Order No. 64) took effect on 2026-05-01, replacing the former *Regulations on the Safety Management of Hazardous Chemicals*. Verify applicable implementing rules before use.

<!-- automd:npm-downloads -->
> npm total downloads: **6,079** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-hazplan-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-hazplan-check` is an offline, read-only DeepSeek Harness (DSH) plugin for process-safety engineers and HAZOP study teams. It reads a JSON or YAML HAZOP worksheet (supporting both Chinese and English headers) and checks it against `rules/hazplan-check.yaml` (`HZ-001`–`HZ-007`) for required columns, node traceability, guide-word vocabularies, process elements, organization risk levels, study subject headers, and literal parameter + guide-word deviation consistency.

![dsh-hazplan-check tool card screenshot](docs/assets/dsh-hazplan-check-tool-card-2026-12-14.png)

## Quick Start

1. Install the plugin:

```sh
dsh plugin --profile <name> add dsh-hazplan-check
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/HZ-001-unsafe.json`)*


2. Enable it in your profile patch (optionally adding your risk levels and custom guide words):

```yaml
- insert:
    - id: dsh-hazplan-check
      name: dsh-hazplan-check
      config:
        riskLevels: [高, 中, 低]
        guideWords: [无, 多, 少, 伴随, 部分, 相反, 异常]
```

3. Verify registration and run the bundled sample (run `pnpm run build` first to emit `lib/`):

```sh
# macOS / Linux
dsh --profile <name> --dump-config | grep 'dsh-hazplan-check'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-hazplan-check'
node samples/quickstart/run.mjs
```

**First-run chat prompt:** *"Check my HAZOP / hazard study plan with `dsh-hazplan-check` and list guide-word or risk-level anomalies."*

Expected output summary: `hazplan_check: 1 issue(s) — error 0, warn 1, info 0` and `skipped: 1` (matching `samples/quickstart/expected/result.json`). Uninstall via `dsh plugin --profile <name> remove dsh-hazplan-check`.

## Core Capabilities

- **Seven rules for HAZOP worksheet quality**: Checks required issue and cause fields (`HZ-001`), node recording (`HZ-002`), standard Table 1/2 or custom guide words (`HZ-003`), element traceability (`HZ-004`), organization risk tiers (`HZ-005`), header study subject (`HZ-006`), and deviation derivation (`HZ-007`).
- **Normalized deviation matching**: `HZ-007` strips whitespace and common connectors (`+`, `、`, `/`, `-`, `—`, `的`, `：`) in either word order to flag copy-paste row mismatches quickly.
- **Bilingual column recognition**: Matches headers case-insensitively while ignoring spaces, underscores, and hyphens (e.g., `Guide Word`, `guide_word`, `guideword`) for commercial HAZOP exports.
- **Explicit skips and read-only safety**: Missing columns or unconfigured lists self-report in `skipped`; pure in-memory execution with zero network or model calls and non-fatal parse `warnings`.

## How It Works

Worksheets are parsed via `parseMaterial()` into `WorksheetInput`, evaluated row by row across six row-level rules plus header rule `HZ-006`, and projected via `buildView()` into `issues[]` and `skipped[]`.

![dsh-hazplan-check matrix and flow](docs/assets/dsh-hazplan-check-flow-v5-light.svg)

## Commands, Tools & UI

- **Tool**: `hazplan_check` (works in both `native` and `ptc` modes; `ptc` is recommended for multi-worksheet batches; full schema and rule list in [docs/configuration.md](docs/configuration.md)).
- **UI**: Renders directly in the DSH host tool card without registering client slots, slash commands, or HTTP routes.

## Configuration

All seven plugin keys (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `riskLevels`, `guideWords`, `timeoutMs`) and four rule-level keys are documented in [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-hazplan-check
      name: dsh-hazplan-check
      config:
        onlyRules: [HZ-001, HZ-002, HZ-003, HZ-007]
        riskLevels: [高, 中, 低]
```

## Security Boundaries, Permissions & Known Limitations

- **Permissions**: Purely local, read-only ESM plugin (`network: false`, `writes: []`) that reads only the user-specified worksheet without outbound traffic, model calls, or file writes.
- **Engineering Scope**: Checks worksheet completeness and literal derivation consistency only—never evaluates node granularity, risk-rating accuracy, process validity of a deviation, or safeguard adequacy.
- **Optional Headers & Custom Lists**: `riskLevels` (`HZ-005`) ships empty and records itself in `skipped` until configured; headerless sheets can set `requireHeader: false` on `HZ-006`.

## Compatibility

- **Host & Runtime**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` default PTC mode), Node.js `^24.22.3 || >=26.13.1`, and `pnpm@11.28.5`.
- **History**: See [CHANGELOG.md](CHANGELOG.md).

## Extensions & Advanced Usage

- **Custom Risk Matrices & Guide Words**: Configure `riskLevels` and pre-declared `guideWords` directly in `cordis.yml`, or copy `rules/hazplan-check.yaml` to tailor `HZ-001` `requiredFields` via `rulesFile`.
- **Batch Auditing**: Combine `ptc` mode with an adjusted `timeoutMs` budget to audit multiple unit worksheets in one session.

## FAQ

**Can it catch 「No Flow」 when the parameter is 「Temperature」 and guide word is 「No」?**
Yes. When all three columns are present, `HZ-007` checks that the deviation text contains the parameter + guide-word combination in either order and flags mismatches typical of copy-paste slips.

**Will `HZ-005` silently pass if `riskLevels` is empty?**
No. Because the standard does not prescribe a single risk scale, an empty `riskLevels` list causes `HZ-005` to report itself under `skipped`.

**Why did a custom guide word trigger `HZ-003`?**
By default `HZ-003` checks against the standard Table 1/2 vocabulary. Add any pre-declared custom guide words to `guideWords` in your config so only unlisted terms are flagged.

## Ecosystem & Interoperability

Part of the [PerryLink](https://github.com/PerryLink) DeepSeek Harness plugin family, pairing with `dsh-hazchem-check`, `dsh-hidden-risk-map`, and `dsh-emergency-plan`. Browse all 99 plugins in [docs/family.md](docs/family.md).

## Development & License

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` runs type-checking, Vitest tests, citation guards (`check:citations`), README sync checks, self-contained verification, and lockfile checks. Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
