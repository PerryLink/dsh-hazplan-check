# dsh-hazplan-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão da `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local offline somente leitura
<!-- /automd:compat -->

> **Aviso regulatório P0 (2026-05-01)**: A *Lei de Segurança de Produtos Químicos Perigosos da RPC* (Ordem Presidencial n.º 64) entrou em vigor em 2026-05-01, revogando o antigo *Regulamento de Gestão de Segurança de Produtos Químicos Perigosos*. Verifique as normas complementares aplicáveis antes do uso.

## Visão geral

`dsh-hazplan-check` é um plugin offline e somente leitura para DeepSeek Harness (DSH), voltado a engenheiros de segurança de processos e equipes de estudo HAZOP. Lê planilhas HAZOP em JSON ou YAML (com cabeçalhos em chinês ou inglês) e verifica `rules/hazplan-check.yaml` (`HZ-001`–`HZ-007`) linha por linha: colunas obrigatórias, rastreabilidade de nós, vocabulário de palavras-guia, elementos de processo, níveis de risco da organização, objeto de estudo no cabeçalho e consistência literal da derivação parâmetro + palavra-guia.

![Captura do cartão de ferramenta dsh-hazplan-check](docs/assets/dsh-hazplan-check-tool-card-2026-12-14.png)

## Início rápido

1. Instale o plugin:

```sh
dsh plugin --profile <name> add dsh-hazplan-check
```

### Experimente primeiro após instalar

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Amostra incluída: `samples/quickstart/input/HZ-001-unsafe.json`)*

2. Ative-o no seu profile patch (opcionalmente configurando níveis de risco e palavras-guia personalizadas):

```yaml
- insert:
    - id: dsh-hazplan-check
      name: dsh-hazplan-check
      config:
        riskLevels: [高, 中, 低]
        guideWords: [无, 多, 少, 伴随, 部分, 相反, 异常]
```

3. Verifique o registro e execute a amostra incluída (execute `pnpm run build` antes para gerar `lib/`):

```sh
# macOS / Linux
dsh --profile <name> --dump-config | grep 'dsh-hazplan-check'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-hazplan-check'
node samples/quickstart/run.mjs
```

**Exemplo de primeiro prompt:** *"Verifique minha planilha HAZOP com `dsh-hazplan-check` e liste anomalias de palavras-guia e níveis de risco."*

Resumo esperado: `hazplan_check: 1 issue(s) — error 0, warn 1, info 0` e `skipped: 1` (conforme `samples/quickstart/expected/result.json`). Para remover: `dsh plugin --profile <name> remove dsh-hazplan-check`.

## Principais recursos

- **Sete regras para qualidade de planilhas HAZOP**: Verifica colunas obrigatórias de desvio/causa (`HZ-001`), registro de nós (`HZ-002`), palavras-guia da Tabela 1/2 ou personalizadas (`HZ-003`), rastreabilidade de elementos (`HZ-004`), níveis de risco organizacionais (`HZ-005`), objeto no cabeçalho (`HZ-006`) e derivação de desvios (`HZ-007`).
- **Correspondência normalizada de desvios**: `HZ-007` ignora espaços e conectores comuns (`+`, `、`, `/`, `-`, `—`, `的`, `：`) em qualquer ordem, detectando rapidamente erros de copiar e colar entre linhas.
- **Reconhecimento bilíngue de colunas**: Comparação sem distinção de maiúsculas que ignora espaços, sublinhados e hifens (ex.: `Guide Word`, `guide_word`, `guideword`) para exportações comerciais de HAZOP.
- **Pulos explícitos e segurança somente leitura**: Colunas ausentes ou listas não configuradas entram em `skipped`; execução pura em memória sem rede, sem chamadas de modelo e com `warnings` não fatais.

## Como funciona

As planilhas são analisadas por `parseMaterial()` em `WorksheetInput`, avaliadas linha a linha por seis regras de linha mais a regra de cabeçalho `HZ-006`, e convertidas por `buildView()` em `issues[]` e `skipped[]`.

![Matriz e fluxo do dsh-hazplan-check](docs/assets/dsh-hazplan-check-flow-v5-light.svg)

## Comandos, ferramentas e interface

- **Ferramenta**: `hazplan_check` (suporta modos `native` e `ptc`; `ptc` é recomendado para lotes de planilhas; esquema completo em [docs/configuration.md](docs/configuration.md)).
- **Interface**: Renderiza diretamente no cartão de ferramenta do host DSH sem registrar slots de cliente, comandos slash ou rotas HTTP.

## Configuração

Todas as sete chaves do plugin (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `riskLevels`, `guideWords`, `timeoutMs`) e quatro chaves por regra estão documentadas em [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-hazplan-check
      name: dsh-hazplan-check
      config:
        onlyRules: [HZ-001, HZ-002, HZ-003, HZ-007]
        riskLevels: [高, 中, 低]
```

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: Plugin ESM totalmente local e somente leitura (`network: false`, `writes: []`) que lê apenas a planilha indicada, sem tráfego externo, chamadas a modelos ou escrita em disco.
- **Escopo de engenharia**: Verifica apenas completude de colunas e consistência literal de derivação—não julga granularidade de nós, precisão da classificação de risco, validade de processo nem suficiência de salvaguardas.
- **Cabeçalhos opcionais e listas personalizadas**: `riskLevels` (`HZ-005`) vem vazio e aparece em `skipped` até ser configurado; planilhas sem cabeçalho podem definir `requireHeader: false` em `HZ-006`.

## Compatibilidade

- **Host e runtime**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão da `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1` e `pnpm@11.28.5`.
- **Histórico**: Consulte [CHANGELOG.md](CHANGELOG.md).

## Extensões e uso avançado

- **Matrizes de risco e palavras-guia personalizadas**: Configure `riskLevels` e `guideWords` pré-declaradas diretamente, ou copie `rules/hazplan-check.yaml` para ajustar `requiredFields` da `HZ-001` via `rulesFile`.
- **Auditoria em lote**: Combine o modo `ptc` com um orçamento `timeoutMs` ajustado para auditar várias planilhas de unidades em uma sessão.

## FAQ

**Ele detecta «Sem fluxo» quando o parâmetro é «Temperatura» e a palavra-guia é «Sem»?**
Sim. Quando as três colunas existem, `HZ-007` verifica se o desvio contém a combinação parâmetro + palavra-guia em qualquer ordem, sinalizando erros de copiar e colar.

**A `HZ-005` passa silenciosamente se `riskLevels` estiver vazio?**
Não. Como a norma não impõe uma escala única de risco, `riskLevels` vazio faz a `HZ-005` registrar-se explicitamente em `skipped`.

**Por que uma palavra-guia personalizada acionou `HZ-003`?**
Por padrão, `HZ-003` verifica a Tabela 1/2 padrão. Adicione suas palavras-guia pré-declaradas em `guideWords` na configuração.

## Ecossistema e interoperabilidade

Parte da família de plugins DeepSeek Harness da PerryLink, combinável com `dsh-hazchem-check`, `dsh-hidden-risk-map` e `dsh-emergency-plan`. Veja o catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa checagem de tipos, testes Vitest, guarda de citações (`check:citations`), sincronização de README, verificação autocontida e checagem de lockfile. Licenciado sob [Apache-2.0](LICENSE).
