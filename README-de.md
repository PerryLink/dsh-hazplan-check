# dsh-hazplan-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus von `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Offline-Nur-Lese-Plugin
<!-- /automd:compat -->

> **P0-Regulierungshinweis (2026-05-01)**: Das *Gesetz der VR China über die Sicherheit gefährlicher Chemikalien* (Präsidialerlass Nr. 64) trat am 2026-05-01 in Kraft und ersetzte die bisherige *Verordnung zur Sicherheitsverwaltung gefährlicher Chemikalien*. Prüfen Sie vor dem Einsatz die geltenden Ausführungsbestimmungen.

## Überblick

`dsh-hazplan-check` ist ein lokales Offline-Nur-Lese-Plugin für DeepSeek Harness (DSH) für Prozesssicherheitsingenieure und HAZOP-Teams. Es liest HAZOP-Arbeitsblätter im JSON- oder YAML-Format (chinesische und englische Spaltennamen) und prüft sie anhand von `rules/hazplan-check.yaml` (`HZ-001`–`HZ-007`) zeilenweise auf Pflichtspalten, Knoten-Nachverfolgbarkeit, Leitwort-Vokabular, Prozesselemente, unternehmensinterne Risikostufen, Kopfzeilen-Studienobjekt und die wörtliche Konsistenz von Parameter + Leitwort zur Abweichung.

![Screenshot der dsh-hazplan-check-Toolkarte](docs/assets/dsh-hazplan-check-tool-card-2026-12-14.png)

## Schnellstart

1. Plugin installieren:

```sh
dsh plugin --profile <name> add dsh-hazplan-check
```

### Nach der Installation zuerst testen

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Mitgeliefertes Beispiel: `samples/quickstart/input/HZ-001-unsafe.json`)*

2. Im Profile-Patch aktivieren (optional mit eigenen Risikostufen und benutzerdefinierten Leitwörtern):

```yaml
- insert:
    - id: dsh-hazplan-check
      name: dsh-hazplan-check
      config:
        riskLevels: [高, 中, 低]
        guideWords: [无, 多, 少, 伴随, 部分, 相反, 异常]
```

3. Registrierung prüfen und Beispiel ausführen (zuerst `pnpm run build` für `lib/` ausführen):

```sh
# macOS / Linux
dsh --profile <name> --dump-config | grep 'dsh-hazplan-check'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-hazplan-check'
node samples/quickstart/run.mjs
```

**Erster Chat-Prompt:** *„Prüfe mein HAZOP-Arbeitsblatt mit `dsh-hazplan-check` und liste Abweichungen bei Leitwörtern und Risikostufen auf.“*

Erwartete Zusammenfassung: `hazplan_check: 1 issue(s) — error 0, warn 1, info 0` und `skipped: 1` (gemäß `samples/quickstart/expected/result.json`). Deinstallation: `dsh plugin --profile <name> remove dsh-hazplan-check`.

## Kernfunktionen

- **Sieben Regeln für HAZOP-Arbeitsblattqualität**: Prüft Pflichtfelder für Problem/Ursache (`HZ-001`), Knotendokumentation (`HZ-002`), Standard-Tabelle-1/2- oder eigene Leitwörter (`HZ-003`), Elementnachweis (`HZ-004`), Risikostufen (`HZ-005`), Studienobjekt im Kopfbereich (`HZ-006`) und Abweichungsableitung (`HZ-007`).
- **Normalisierter Abweichungsabgleich**: `HZ-007` ignoriert Leerzeichen und übliche Verbinder (`+`, `、`, `/`, `-`, `—`, `的`, `：`) in beiden Wortfolgen und deckt Copy-Paste-Zeilenfehler sofort auf.
- **Zweisprachige Spaltenerkennung**: Groß-/Kleinschreibung sowie Leerzeichen, Unterstriche und Bindestriche werden ignoriert (z. B. `Guide Word`, `guide_word`, `guideword`) für Exporte kommerzieller HAZOP-Tools.
- **Explizite Skips und Nur-Lese-Sicherheit**: Fehlende Spalten oder unkonfigurierte Listen erscheinen in `skipped`; reine In-Memory-Ausführung ohne Netzwerk, ohne Modellaufrufe und mit nicht-fatalen Parse-`warnings`.

## Funktionsweise

Arbeitsblätter werden über `parseMaterial()` in `WorksheetInput` geparst, zeilenweise durch sechs Zeilenregeln plus Kopfregel `HZ-006` rein funktional geprüft und über `buildView()` in `issues[]` sowie `skipped[]` ausgegeben.

![dsh-hazplan-check Prüfmatrix und Ablauf](docs/assets/dsh-hazplan-check-flow-v5-light.svg)

## Befehle, Tools & UI

- **Tool**: `hazplan_check` (unterstützt `native`- und `ptc`-Modus; `ptc` empfohlen für mehrere Arbeitsblätter; vollständiges Schema in [docs/configuration.md](docs/configuration.md)).
- **UI**: Direkte Anzeige in der DSH-Host-Toolkarte ohne eigene Client-Slots, Slash-Befehle oder HTTP-Routen.

## Konfiguration

Alle sieben Plugin-Schlüssel (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `riskLevels`, `guideWords`, `timeoutMs`) und vier Regelparameter sind in [docs/configuration.md](docs/configuration.md) dokumentiert.

```yaml
- insert:
    - id: dsh-hazplan-check
      name: dsh-hazplan-check
      config:
        onlyRules: [HZ-001, HZ-002, HZ-003, HZ-007]
        riskLevels: [高, 中, 低]
```

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Berechtigungen**: Rein lokales Nur-Lese-ESM-Plugin (`network: false`, `writes: []`), das nur das angegebene Arbeitsblatt liest—ohne ausgehenden Datenverkehr, Modellaufrufe oder Schreibzugriffe.
- **Ingenieurtechnische Grenze**: Prüft ausschließlich Spaltenvollständigkeit und wörtliche Ableitungskonsistenz; bewertet weder Knotengranularität, Risikoeinstufung, verfahrenstechnische Plausibilität noch Schutzmaßnahmen.
- **Optionale Kopfzeilen & eigene Listen**: `riskLevels` (`HZ-005`) ist standardmäßig leer und landet bis zur Konfiguration in `skipped`; für Blätter ohne Kopfzeile `requireHeader: false` bei `HZ-006` setzen.

## Kompatibilität

- **Host & Laufzeit**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus von `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1` und `pnpm@11.28.5`.
- **Verlauf**: Siehe [CHANGELOG.md](CHANGELOG.md).

## Erweiterungen & fortgeschrittene Nutzung

- **Eigene Risikomatrizen & Leitwörter**: `riskLevels` und vorab definierte `guideWords` direkt konfigurieren oder `rules/hazplan-check.yaml` kopieren und `HZ-001` `requiredFields` per `rulesFile` anpassen.
- **Batch-Prüfung**: `ptc`-Modus mit angepasstem `timeoutMs`-Budget kombinieren, um mehrere Anlagenblätter in einer Sitzung zu prüfen.

## FAQ

**Erkennt es „Kein Durchfluss“, wenn Parameter „Temperatur“ und Leitwort „Kein“ lauten?**
Ja. Sind alle drei Spalten vorhanden, prüft `HZ-007`, ob der Abweichungstext die Kombination aus Parameter und Leitwort in beliebiger Reihenfolge enthält, und meldet typische Copy-Paste-Fehler.

**Besteht `HZ-005` stillschweigend, wenn `riskLevels` leer ist?**
Nein. Da die Norm keine einheitliche Risikoskala vorschreibt, meldet sich `HZ-005` bei leerem `riskLevels` explizit unter `skipped`.

**Warum löst ein eigenes Leitwort `HZ-003` aus?**
Standardmäßig prüft `HZ-003` gegen Tabelle 1/2. Ergänzen Sie vorab festgelegte eigene Leitwörter unter `guideWords`.

## Ökosystem & Interoperabilität

Teil der von PerryLink gepflegten DeepSeek-Harness-Plugin-Familie, kombinierbar mit `dsh-hazchem-check`, `dsh-hidden-risk-map` und `dsh-emergency-plan`. Gesamtübersicht in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` führt Typprüfung, Vitest-Tests, Zitationsprüfung (`check:citations`), README-Sync-Prüfung, Self-Contained-Check und Lockfile-Check aus. Lizenziert unter [Apache-2.0](LICENSE).
