# dsh-hazplan-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本地唯讀外掛
<!-- /automd:compat -->

> **P0 法規時效預警（2026-05-01）**：《中華人民共和國危險化學品安全法》（主席令第 64 號）已於 2026-05-01 施行，原《危險化學品安全管理條例》已廢止，使用前請核對新法配套細則。

## 簡介

`dsh-hazplan-check` 是一款面向製程安全與 HAZOP 分析團隊的 DeepSeek Harness（DSH）純本地唯讀核查外掛。外掛讀取 JSON 或 YAML 格式的 HAZOP 分析工作表（支援中英文欄位名稱），依據隨套件附帶的規則庫 `rules/hazplan-check.yaml`（`HZ-001`–`HZ-007`）逐列核對必填欄位、節點留痕、引導詞詞表、製程要素來源、機構風險檔位、表頭分析對象及「偏差 = 製程參數 × 引導詞」推導一致性，輸出精確到列與欄的覆核差異清單。

![dsh-hazplan-check 工具卡片截圖](docs/assets/dsh-hazplan-check-tool-card-2026-12-14.png)

## 快速上手

1. 安裝外掛：

```sh
dsh plugin --profile <name> add dsh-hazplan-check
```

### 裝完後第一句試試

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(隨附範例路徑：`samples/quickstart/input/HZ-001-unsafe.json`，零準備直接可測)*

2. 在 profile patch 中啟用外掛（可選設定機構風險檔位與自訂引導詞）：

```yaml
- insert:
    - id: dsh-hazplan-check
      name: dsh-hazplan-check
      config:
        riskLevels: [高, 中, 低]
        guideWords: [无, 多, 少, 伴随, 部分, 相反, 异常]
```

3. 驗證外掛已載入，並以專案隨附範例執行一次（須先執行 `pnpm run build` 產生 `lib/`）：

```sh
# macOS / Linux
dsh --profile <name> --dump-config | grep 'dsh-hazplan-check'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-hazplan-check'
node samples/quickstart/run.mjs
```

**首跑對話範例**：*「用 `dsh-hazplan-check` 核驗我的 HAZOP / 危險源排查計畫表，列出引導詞與風險檔位異常項。」*

範例輸出摘要為 `hazplan_check: 1 issue(s) — error 0, warn 1, info 0` 與 `skipped: 1`（對應 `samples/quickstart/expected/result.json`）。移除請執行 `dsh plugin --profile <name> remove dsh-hazplan-check`。

## 核心能力

- **七條規則涵蓋 HAZOP 工作表結構與推導**：核對單項問題與原因必填（`HZ-001`）、節點留痕（`HZ-002`）、標準表 1/表 2 或自訂引導詞（`HZ-003`）、製程要素識別（`HZ-004`）、機構風險檔位（`HZ-005`）、表頭分析對象（`HZ-006`）與偏差組合推導一致性（`HZ-007`）。
- **偏差組合智慧正規化**：`HZ-007` 自動忽略空白與常見連接符（`+`、`、`、`/`、`-`、`—`、`的`、`：`）並相容兩種語序，快速找出複製貼上串列錯誤。
- **中英文欄位名稱相容**：不區分大小寫並忽略空白、底線與連字號（如 `Guide Word`、`guide_word`、`guideword`），可直接處理商業 HAZOP 工具匯出的工作表。
- **透明的未執行與唯讀保障**：缺欄或未設定風險檔位時規則自動進入 `skipped`；不連網、不呼叫模型、不修改原檔，並附帶非致命解析提示 `warnings`。

## 工作原理

工作表經 `parseMaterial()` 轉換為 `WorksheetInput` 後，逐列對照 6 條列級規則與 1 條表頭規則（`HZ-006`）執行純函式比對，結果匯入 `buildView()` 分別產出 `issues[]` 與 `skipped[]`。

![dsh-hazplan-check 核對矩陣與流程](docs/assets/dsh-hazplan-check-flow-v5-light.svg)

## 命令、工具與介面

- **工具**：`hazplan_check`（支援 `native` 與 `ptc` 模式，批次核對多份工作表建議採用 `ptc`；完整參數與規則表見 [設定與規則參考](docs/configuration.md)）。
- **介面**：不註冊額外用戶端 slot、命令或 HTTP 路由，核對結果直接透過 DSH 宿主工具結果卡展示。

## 配置

全部 7 個外掛設定鍵（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`riskLevels`、`guideWords`、`timeoutMs`）與 4 個規則級參數詳見 [docs/configuration.md](docs/configuration.md)。

```yaml
- insert:
    - id: dsh-hazplan-check
      name: dsh-hazplan-check
      config:
        onlyRules: [HZ-001, HZ-002, HZ-003, HZ-007]
        riskLevels: [高, 中, 低]
```

## 安全邊界、權限與已知限制

- **執行權限**：純本地唯讀 ESM 外掛，`network: false`、`writes: []`，僅讀取使用者指定的工作表材料，不外發、不呼叫模型、不修改原檔。
- **製程判斷邊界**：僅核對工作表欄位齊備性與字面組合一致性，不判斷節點劃分粒度是否合理、風險定級是否準確、偏差在製程上是否成立或安全措施是否充分。
- **表頭與自訂清單說明**：風險檔位（`HZ-005`）預設為空，未設定時進入 `skipped`；無表頭工作表可透過規則級 `requireHeader: false` 關閉 `HZ-006`。

## 相容性

- **宿主與執行環境**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）、Node.js `^24.22.3 || >=26.13.1`、套件管理器 `pnpm@11.28.5`。
- **變更紀錄**：版本更新與相容說明見 [CHANGELOG.md](CHANGELOG.md)。

## 擴充與進階

- **依企業風險矩陣與自訂引導詞擴充**：無須修改原始碼，在設定中傳入 `riskLevels` 與分析前已存檔的 `guideWords`，或複製 `rules/hazplan-check.yaml` 並調整 `HZ-001` `requiredFields` 後透過 `rulesFile` 載入。
- **批次工作表核查**：搭配 DSH 的 `ptc` 模式與 `timeoutMs` 預算，可在單次會話內批次核對多套裝置 HAZOP 分析表。

## FAQ

**`偏差` 寫「無流量」而 `工艺参数` 是「溫度」、`引导词` 是「無」，能查出來嗎？**
可以。`HZ-007` 在三欄皆存在時核對 `偏差` 是否包含 `工艺参数` 與 `引导词` 的組合，不符即回報該列，常用於找出複製貼上串列錯誤。

**未設定風險檔位時，`HZ-005` 會預設放行嗎？**
不會。標準未統一規定風險刻度，`riskLevels` 為空時 `HZ-005` 會明確進入 `skipped`，不會靜默通過。

**表裡用了自訂引導詞為何被提示？**
預設依標準表 1/表 2 詞表檢查。若分析前已定義並存檔自訂引導詞，請將其加入 `guideWords` 設定即可不再提示。

## 生態與互操作

本外掛屬於 PerryLink 維護的 DeepSeek Harness 外掛家族，可與 `dsh-hazchem-check`、`dsh-hidden-risk-map`、`dsh-emergency-plan` 組成製程安全核查鏈路。完整外掛清單與狀態見 [PerryLink 外掛家族目錄](docs/family.md)。

## 開發與授權條款

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依序執行型別檢查、單元測試、引文守衛（`check:citations`）、README 同步校驗、自包含校驗與鎖定檔檢查。本專案採用 [Apache-2.0](LICENSE) 授權條款。
