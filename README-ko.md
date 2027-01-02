# dsh-hazplan-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` 기본 PTC 모드 지원) · Node `^24.22.3 || >=26.13.1` · 오프라인 읽기 전용 로컬 플러그인
<!-- /automd:compat -->

> **P0 법규 최신성 안내 (2026-05-01)**: 《중화인민공화국 위험화학품안전법》(주석령 제64호)이 2026-05-01 시행됨에 따라 기존 《위험화학품 안전관리 조례》는 폐지되었습니다. 사용 전 신법 하위 세칙을 확인하십시오.

## 개요

`dsh-hazplan-check`는 공정 안전 엔지니어와 HAZOP 분석팀을 위한 오프라인 읽기 전용 DeepSeek Harness(DSH) 플러그인입니다. JSON 또는 YAML 형식의 HAZOP 워크시트(중문/영문 헤더 지원)를 읽어 내장 규칙집 `rules/hazplan-check.yaml`(`HZ-001`–`HZ-007`)에 따라 필수 열, 노드 기록, 가이드워드 어휘, 공정 요소, 기관 위험 등급, 헤더 분석 대상 및 「이탈 = 공정 변수 × 가이드워드」 도출 일관성을 행 단위로 검증합니다.

![dsh-hazplan-check 도구 카드 스크린샷](docs/assets/dsh-hazplan-check-tool-card-2026-12-14.png)

## 빠른 시작

1. 플러그인을 설치합니다:

```sh
dsh plugin --profile <name> add dsh-hazplan-check
```

### 설치 후 첫 문장 테스트

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(내장 샘플 경로: `samples/quickstart/input/HZ-001-unsafe.json`)*

2. profile patch에서 플러그인을 활성화합니다(선택적으로 기관 위험 등급 및 사용자 정의 가이드워드 설정):

```yaml
- insert:
    - id: dsh-hazplan-check
      name: dsh-hazplan-check
      config:
        riskLevels: [高, 中, 低]
        guideWords: [无, 多, 少, 伴随, 部分, 相反, 异常]
```

3. 로드 상태를 확인하고 내장 샘플을 실행합니다(먼저 `pnpm run build`로 `lib/`를 생성해야 합니다):

```sh
# macOS / Linux
dsh --profile <name> --dump-config | grep 'dsh-hazplan-check'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-hazplan-check'
node samples/quickstart/run.mjs
```

**첫 실행 프롬프트 예시**: *"내 HAZOP 워크시트를 `dsh-hazplan-check`로 검증해서 가이드워드와 위험 등급 이상 항목을 정리해 줘."*

예상 요약 출력은 `hazplan_check: 1 issue(s) — error 0, warn 1, info 0` 및 `skipped: 1`입니다(`samples/quickstart/expected/result.json`과 일치). 제거하려면 `dsh plugin --profile <name> remove dsh-hazplan-check`를 실행하세요.

## 핵심 기능

- **HAZOP 워크시트 구조와 도출을 검증하는 7개 규칙**: 필수 항목 및 원인(`HZ-001`), 노드 기록(`HZ-002`), 표준 표 1/2 또는 사용자 정의 가이드워드(`HZ-003`), 공정 요소(`HZ-004`), 기관 위험 등급(`HZ-005`), 헤더 분석 대상(`HZ-006`), 이탈 도출 일관성(`HZ-007`)을 점검합니다.
- **이탈 조합 정규화 매칭**: `HZ-007`은 공백과 일반 연결 기호(`+`, `、`, `/`, `-`, `—`, `的`, `：`)를 무시하고 양방향 어순을 지원해 복사/붙여넣기 행 밀림 오류를 빠르게 찾아냅니다.
- **중문/영문 열 이름 호환**: 대소문자, 공백, 밑줄, 하이픈을 무시(예: `Guide Word`, `guide_word`, `guideword`)하여 상용 HAZOP 도구에서 내보낸 시트를 바로 처리합니다.
- **투명한 건너뜀 및 읽기 전용 보장**: 열이 없거나 `riskLevels`가 비어 있으면 규칙이 `skipped`에 명시 기록됩니다. 네트워크 호출, 모델 호출, 원본 수정 없이 동작하며 비치명적 파싱 경고 `warnings`를 함께 제공합니다.

## 동작 원리

워크시트는 `parseMaterial()`을 통해 `WorksheetInput`으로 파싱된 뒤 6개의 행 규칙과 1개의 헤더 규칙(`HZ-006`)으로 순수 함수 평가를 거쳐 `buildView()`에서 `issues[]`와 `skipped[]`로 출력됩니다.

![dsh-hazplan-check 검증 매트릭스 및 흐름](docs/assets/dsh-hazplan-check-flow-v5-light.svg)

## 명령어, 도구 및 UI

- **도구**: `hazplan_check`(`native` 및 `ptc` 모드 지원, 여러 워크시트 일괄 점검 시 `ptc` 권장; 전체 매개변수와 규칙 표는 [docs/configuration.md](docs/configuration.md) 참고).
- **UI**: 별도의 클라이언트 slot, 슬래시 명령어, HTTP 라우트를 등록하지 않고 DSH 호스트 도구 결과 카드에 직접 표시합니다.

## 설정

전체 7개 플러그인 설정 키(`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `riskLevels`, `guideWords`, `timeoutMs`)와 4개 규칙별 매개변수는 [docs/configuration.md](docs/configuration.md)에서 확인할 수 있습니다.

```yaml
- insert:
    - id: dsh-hazplan-check
      name: dsh-hazplan-check
      config:
        onlyRules: [HZ-001, HZ-002, HZ-003, HZ-007]
        riskLevels: [高, 中, 低]
```

## 보안 경계, 권한 및 알려진 제한 사항

- **실행 권한**: 완전 로컬 읽기 전용 ESM 플러그인(`network: false`, `writes: []`). 사용자가 지정한 워크시트만 읽으며 외부 전송, 모델 호출, 파일 쓰기를 수행하지 않습니다.
- **공정 판단 경계**: 워크시트 열 완비성과 문자 조합 일관성만 검사하며, 노드 분할 적정성, 위험 등급 정확성, 이탈의 공정 타당성 또는 안전 조치의 충분성은 판단하지 않습니다.
- **헤더 및 사용자 목록 안내**: `riskLevels`(`HZ-005`)는 기본값이 비어 있어 미설정 시 `skipped`로 기록됩니다. 헤더 없는 시트는 `HZ-006`의 `requireHeader: false`로 비활성화할 수 있습니다.

## 호환성

- **호스트 및 런타임**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` 기본 PTC 모드 지원), Node.js `^24.22.3 || >=26.13.1`, `pnpm@11.28.5`.
- **변경 이력**: [CHANGELOG.md](CHANGELOG.md)를 참고하세요.

## 확장 및 고급 활용

- **기업 위험 매트릭스 및 사용자 정의 가이드워드**: 소스 수정 없이 `riskLevels`와 사전 정의된 `guideWords`를 설정하거나 `rules/hazplan-check.yaml`을 복사해 `HZ-001` `requiredFields`를 조정한 뒤 `rulesFile`로 로드할 수 있습니다.
- **일괄 워크시트 감사**: `ptc` 모드와 `timeoutMs` 예산을 조합해 한 세션에서 여러 설비의 HAZOP 시트를 일괄 검증합니다.

## FAQ

**공정 변수가 「온도」, 가이드워드가 「없음」인데 이탈이 「유량 없음」으로 적힌 행을 찾아내나요?**
네. 세 열이 모두 존재할 때 `HZ-007`이 이탈 텍스트에 변수와 가이드워드 조합이 포함되는지 양방향 어순으로 확인해 복사/붙여넣기 오류를 보고합니다.

**`riskLevels`를 설정하지 않으면 `HZ-005`가 자동으로 통과되나요?**
아니요. 표준에 단일 위험 척도가 고정되어 있지 않으므로 `riskLevels`가 비어 있으면 `HZ-005`는 조용히 통과하지 않고 `skipped`에 명시 기록됩니다.

**사용자 정의 가이드워드가 `HZ-003` 경고를 일으키는 이유는 무엇인가요?**
기본적으로 표준 표 1/2 어휘와 대조합니다. 분석 전 정의해 둔 사용자 정의 가이드워드를 `guideWords` 설정에 추가하면 경고에서 제외됩니다.

## 생태계 및 상호운용

PerryLink가 유지관리하는 DeepSeek Harness 플러그인 제품군의 일부이며, `dsh-hazchem-check`, `dsh-hidden-risk-map`, `dsh-emergency-plan`과 함께 공정 안전 점검 체인을 구성할 수 있습니다. 전체 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check`는 타입 검사, Vitest 단위 테스트, 인용 가드(`check:citations`), README 동기화 검사, 자체 포함 검증, 락파일 검사를 순서대로 실행합니다. [Apache-2.0](LICENSE) 라이선스를 따릅니다.
