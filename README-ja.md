# dsh-hazplan-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` デフォルト PTC モード対応） · Node `^24.22.3 || >=26.13.1` · オフライン読み取り専用ローカルプラグイン
<!-- /automd:compat -->

> **P0 法令鮮度通知（2026-05-01）**：『中華人民共和国危険化学品安全法』（主席令第 64 号）が 2026-05-01 に施行され、旧『危険化学品安全管理条例』は廃止されました。使用前に新法の関連細則を確認してください。

## 概要

`dsh-hazplan-check` はプロセス安全技術者および HAZOP 分析チーム向けのオフライン・読み取り専用 DeepSeek Harness（DSH）プラグインです。JSON または YAML 形式の HAZOP ワークシート（中英ヘッダー両対応）を読み込み、同梱ルール集 `rules/hazplan-check.yaml`（`HZ-001`–`HZ-007`）に基づき、必須列、ノード記録、ガイドワード語彙、プロセス要素、組織リスク区分、ヘッダー対象名、および「逸脱 = プロセス変数 × ガイドワード」の導出整合性を行単位で検証します。

![dsh-hazplan-check ツールカード画面](docs/assets/dsh-hazplan-check-tool-card-2026-12-14.png)

## クイックスタート

1. プラグインをインストールします：

```sh
dsh plugin --profile <name> add dsh-hazplan-check
```

### インストール後まず試すフレーズ

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(同梱サンプル：`samples/quickstart/input/HZ-001-unsafe.json`)*

2. profile patch で有効化します（任意で組織のリスク区分やカスタムガイドワードを設定可能）：

```yaml
- insert:
    - id: dsh-hazplan-check
      name: dsh-hazplan-check
      config:
        riskLevels: [高, 中, 低]
        guideWords: [无, 多, 少, 伴随, 部分, 相反, 异常]
```

3. 読み込みを確認し、同梱サンプルを実行します（事前に `pnpm run build` で `lib/` を生成してください）：

```sh
# macOS / Linux
dsh --profile <name> --dump-config | grep 'dsh-hazplan-check'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-hazplan-check'
node samples/quickstart/run.mjs
```

**初回プロンプト例**：*「`dsh-hazplan-check` で HAZOP ワークシートを検証し、ガイドワードやリスク区分の不整合を一覧表示して。」*

期待される出力サマリーは `hazplan_check: 1 issue(s) — error 0, warn 1, info 0` および `skipped: 1` です（`samples/quickstart/expected/result.json` と一致）。アンインストールは `dsh plugin --profile <name> remove dsh-hazplan-check` を実行します。

## 主な機能

- **HAZOP ワークシート構造と導出を網羅する 7 ルール**：必須項目・原因列（`HZ-001`）、ノード記録（`HZ-002`）、標準表 1/2 またはカスタムガイドワード（`HZ-003`）、プロセス要素（`HZ-004`）、組織リスク区分（`HZ-005`）、ヘッダー対象名（`HZ-006`）、逸脱導出整合性（`HZ-007`）を検証します。
- **逸脱組み合わせの正規化照合**：`HZ-007` は空白や一般的な接続記号（`+`、`、`、`/`、`-`、`—`、`的`、`：`）を無視し、両語順に対応してコピー＆ペーストによる行ずれを迅速に検出します。
- **中英バイリンガル列名対応**：大文字・小文字や空白・アンダースコア・ハイフンを無視（例：`Guide Word`、`guide_word`、`guideword`）し、商用 HAZOP ツールの出力をそのまま処理できます。
- **明示的なスキップと読み取り専用設計**：列欠落や `riskLevels` 未設定時は `skipped` に明示記録されます。ネットワーク通信・モデル呼び出し・元ファイル変更を行わず、非致命的な解析警告 `warnings` も返します。

## 動作の仕組み

ワークシートは `parseMaterial()` で `WorksheetInput` に変換され、6 つの行ルールと 1 つのヘッダールール（`HZ-006`）で純粋関数評価を行った後、`buildView()` により `issues[]` と `skipped[]` へ整形されます。

![dsh-hazplan-check 検証マトリクスとフロー](docs/assets/dsh-hazplan-check-flow-v5-light.svg)

## コマンド・ツール・UI

- **ツール**：`hazplan_check`（`native` / `ptc` 両モード対応。複数ワークシートの一括検証には `ptc` を推奨。詳細なパラメータとルール一覧は [docs/configuration.md](docs/configuration.md) を参照）。
- **UI**：追加のクライアント slot、スラッシュコマンド、HTTP ルートは登録せず、DSH ホストのツール結果カードに直接表示します。

## 設定

全 7 つのプラグイン設定キー（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`riskLevels`、`guideWords`、`timeoutMs`）と 4 つのルール個別パラメータの詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

```yaml
- insert:
    - id: dsh-hazplan-check
      name: dsh-hazplan-check
      config:
        onlyRules: [HZ-001, HZ-002, HZ-003, HZ-007]
        riskLevels: [高, 中, 低]
```

## セキュリティ境界・権限・既知の制限

- **実行権限**：完全ローカル読み取り専用 ESM プラグイン（`network: false`、`writes: []`）。指定ワークシートのみを読み取り、外部送信・モデル呼び出し・ファイル書き込みは行いません。
- **工学的判断の境界**：ワークシートの列網羅性と字面上の導出整合性のみを検証します。ノード分割粒度の妥当性、リスク等級の正確性、逸脱のプロセス妥当性、安全対策の十分性は判断しません。
- **ヘッダーとカスタム一覧**：`riskLevels`（`HZ-005`）の初期値は空であり、未設定時は `skipped` に記録されます。ヘッダーなしシートでは `HZ-006` の `requireHeader: false` で無効化できます。

## 互換性

- **ホストとランタイム**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` デフォルト PTC モード対応）、Node.js `^24.22.3 || >=26.13.1`、`pnpm@11.28.5`。
- **変更履歴**：[CHANGELOG.md](CHANGELOG.md) を参照してください。

## 拡張と応用

- **企業リスクマトリクスとカスタムガイドワード**：ソースコードを変更せず `riskLevels` と事前定義済み `guideWords` を設定できるほか、`rules/hazplan-check.yaml` を複製して `HZ-001` の `requiredFields` を調整し `rulesFile` で読み込めます。
- **一括ワークシート監査**：`ptc` モードと `timeoutMs` 予算を組み合わせ、1 セッション内で複数装置の HAZOP 表をまとめて検証できます。

## FAQ

**パラメータが「温度」、ガイドワードが「無」なのに逸脱が「無流量」となっている行を検出できますか？**
はい。3 列すべてが存在する場合、`HZ-007` が逸脱文字列にパラメータとガイドワードの組み合わせが含まれるかを両語順で検証し、コピペによる行ずれを報告します。

**`riskLevels` が未設定の場合、`HZ-005` は自動的に合格になりますか？**
いいえ。標準で単一のリスク尺度が定められていないため、`riskLevels` が空の場合は `HZ-005` が明示的に `skipped` へ記録されます。

**カスタムガイドワードを使うと `HZ-003` で警告が出るのはなぜですか？**
既定では標準表 1/2 の語彙と照合します。分析前に定義・保存したカスタムガイドワードは `guideWords` 設定に追加してください。

## エコシステムと相互運用

PerryLink が保守する DeepSeek Harness プラグインファミリーの一員であり、`dsh-hazchem-check`、`dsh-hidden-risk-map`、`dsh-emergency-plan` と連携してプロセス安全監査フローを構築できます。全体一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` は型チェック、Vitest テスト、引用ガード（`check:citations`）、README 同期チェック、自己完結チェック、ロックファイル検査を順に実行します。ライセンスは [Apache-2.0](LICENSE) です。
