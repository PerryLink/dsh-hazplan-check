# dsh-hazplan-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule
<!-- /automd:compat -->

> **Alerte réglementaire P0 (2026-05-01)** : La *Loi sur la sécurité des produits chimiques dangereux de la RPC* (Décret présidentiel n° 64) est entrée en vigueur le 2026-05-01, abrogeant l'ancien *Règlement sur la gestion de la sécurité des produits chimiques dangereux*. Vérifiez les textes d'application en vigueur avant utilisation.

## Présentation

`dsh-hazplan-check` est un plugin DeepSeek Harness (DSH) local, hors ligne et en lecture seule, conçu pour les ingénieurs sécurité des procédés et les équipes HAZOP. Il lit des feuilles de travail HAZOP au format JSON ou YAML (en-têtes chinois et anglais pris en charge) et vérifie `rules/hazplan-check.yaml` (`HZ-001`–`HZ-007`) ligne par ligne : colonnes obligatoires, traçabilité des nœuds, mots-guides, éléments de procédé, niveaux de risque internes, objet d'étude en en-tête et cohérence littérale de la dérivation paramètre + mot-guide.

![Capture de la carte outil dsh-hazplan-check](docs/assets/dsh-hazplan-check-tool-card-2026-12-14.png)

## Démarrage rapide

1. Installez le plugin :

```sh
dsh plugin --profile <name> add dsh-hazplan-check
```

### Premier essai après installation

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Exemple inclus : `samples/quickstart/input/HZ-001-unsafe.json`)*

2. Activez-le dans votre profile patch (avec niveaux de risque et mots-guides personnalisés en option) :

```yaml
- insert:
    - id: dsh-hazplan-check
      name: dsh-hazplan-check
      config:
        riskLevels: [高, 中, 低]
        guideWords: [无, 多, 少, 伴随, 部分, 相反, 异常]
```

3. Vérifiez l'enregistrement et lancez l'exemple inclus (exécutez d'abord `pnpm run build` pour générer `lib/`) :

```sh
# macOS / Linux
dsh --profile <name> --dump-config | grep 'dsh-hazplan-check'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-hazplan-check'
node samples/quickstart/run.mjs
```

**Exemple de premier prompt :** *« Vérifie ma feuille HAZOP avec `dsh-hazplan-check` et liste les anomalies de mots-guides et de niveaux de risque. »*

Résumé attendu : `hazplan_check: 1 issue(s) — error 0, warn 1, info 0` et `skipped: 1` (conforme à `samples/quickstart/expected/result.json`). Désinstallation : `dsh plugin --profile <name> remove dsh-hazplan-check`.

## Fonctionnalités clés

- **Sept règles pour la qualité des feuilles HAZOP** : Vérifie les champs obligatoires problème/cause (`HZ-001`), la traçabilité des nœuds (`HZ-002`), les mots-guides Tableau 1/2 ou personnalisés (`HZ-003`), les éléments de procédé (`HZ-004`), les niveaux de risque (`HZ-005`), l'objet d'étude en en-tête (`HZ-006`) et la dérivation des déviations (`HZ-007`).
- **Normalisation des combinaisons de déviation** : `HZ-007` ignore les espaces et connecteurs courants (`+`, `、`, `/`, `-`, `—`, `的`, `：`) dans les deux ordres pour repérer vite les erreurs de copier-coller.
- **Colonnes bilingues** : Correspondance insensible à la casse ignorant espaces, tirets bas et traits d'union (ex. `Guide Word`, `guide_word`, `guideword`) pour les exports HAZOP commerciaux.
- **Ignorés explicites et lecture seule** : Les colonnes manquantes ou listes vides sont signalées dans `skipped` ; exécution pure en mémoire sans réseau, sans appel modèle et avec `warnings` non bloquants.

## Fonctionnement

Les feuilles sont analysées via `parseMaterial()` en `WorksheetInput`, évaluées ligne par ligne par six règles de ligne et la règle d'en-tête `HZ-006`, puis projetées par `buildView()` en `issues[]` et `skipped[]`.

![Matrice et flux de dsh-hazplan-check](docs/assets/dsh-hazplan-check-flow-v5-light.svg)

## Commandes, outils et interface

- **Outil** : `hazplan_check` (compatible modes `native` et `ptc` ; `ptc` recommandé pour l'audit par lots ; schéma complet dans [docs/configuration.md](docs/configuration.md)).
- **Interface** : Affichage direct dans la carte outil de l'hôte DSH sans slot client, commande slash ni route HTTP supplémentaire.

## Configuration

Les sept clés du plugin (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `riskLevels`, `guideWords`, `timeoutMs`) et quatre paramètres par règle sont détaillés dans [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-hazplan-check
      name: dsh-hazplan-check
      config:
        onlyRules: [HZ-001, HZ-002, HZ-003, HZ-007]
        riskLevels: [高, 中, 低]
```

## Limites de sécurité, permissions et restrictions connues

- **Permissions** : Plugin ESM purement local en lecture seule (`network: false`, `writes: []`) qui lit uniquement la feuille fournie, sans trafic sortant, appel modèle ni écriture de fichier.
- **Périmètre d'ingénierie** : Vérifie uniquement l'exhaustivité des colonnes et la cohérence littérale de dérivation ; ne juge pas la granularité des nœuds, la justesse du niveau de risque, la validité procédé ni la suffisance des barrières.
- **En-têtes optionnels et listes personnalisées** : `riskLevels` (`HZ-005`) est vide par défaut et passe en `skipped` tant qu'il n'est pas configuré ; utilisez `requireHeader: false` sur `HZ-006` pour les feuilles sans en-tête.

## Compatibilité

- **Hôte et runtime** : DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1` et `pnpm@11.28.5`.
- **Historique** : Voir [CHANGELOG.md](CHANGELOG.md).

## Extensions et usage avancé

- **Matrices de risque et mots-guides personnalisés** : Configurez `riskLevels` et `guideWords` prédéclarés, ou copiez `rules/hazplan-check.yaml` pour adapter `requiredFields` de `HZ-001` via `rulesFile`.
- **Audit par lots** : Associez le mode `ptc` à un budget `timeoutMs` adapté pour vérifier plusieurs feuilles d'unités en une session.

## FAQ

**Détecte-t-il « Pas de débit » quand le paramètre est « Température » et le mot-guide « Pas de » ?**
Oui. Lorsque les trois colonnes sont présentes, `HZ-007` vérifie que la déviation contient la combinaison paramètre + mot-guide dans un ordre ou l'autre, révélant les erreurs de copier-coller.

**`HZ-005` valide-t-elle silencieusement si `riskLevels` est vide ?**
Non. La norme ne fixant pas d'échelle unique, une liste `riskLevels` vide place explicitement `HZ-005` dans `skipped`.

**Pourquoi un mot-guide personnalisé déclenche-t-il `HZ-003` ?**
Par défaut `HZ-003` vérifie le vocabulaire standard Tableau 1/2. Ajoutez vos mots-guides prédéclarés dans `guideWords`.

## Écosystème et interopérabilité

Membre de la famille de plugins DeepSeek Harness maintenue par PerryLink, associable à `dsh-hazchem-check`, `dsh-hidden-risk-map` et `dsh-emergency-plan`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` exécute la vérification de types, les tests Vitest, le garde-fou de citations (`check:citations`), la synchronisation des README, la vérification autonome et celle du lockfile. Licence [Apache-2.0](LICENSE).
