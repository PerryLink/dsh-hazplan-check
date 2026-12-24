# dsh-hazplan-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- automd:compat -->

> **Aviso regulatório P0 (2026-05-01)**: A *Lei de Segurança de Produtos Químicos Perigosos da RPC* (Ordem Presidencial n.º 64) entrou em vigor em 2026-05-01, substituindo o antigo *Regulamento de Gestão de Segurança de Produtos Químicos Perigosos*. Verifique as normas de implementação aplicáveis antes do uso.

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **6,079** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-hazplan-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-hazplan-check` é um plugin offline e somente leitura para DeepSeek Harness (DSH) voltado a engenheiros de segurança de processo e equipes de estudo HAZOP. Ele lê uma planilha HAZOP em JSON ou YAML (com suporte a cabeçalhos em chinês e inglês) e a verifica frente a `rules/hazplan-check.yaml` (`HZ-001`–`HZ-007`) quanto a colunas obrigatórias, rastreabilidade de nós, vocabulários de palavras-guia, elementos de processo, níveis de risco da organização, assunto do estudo no cabeçalho e consistência literal de desvio entre parâmetro e palavra-guia.

![dsh-hazplan-check tool card screenshot](docs/assets/dsh-hazplan-check-tool-card-2026-12-14.png)

## Início rápido

1. Instale o plugin:

```sh
dsh plugin --profile <name> add dsh-hazplan-check
```

2. Ative-o no patch do seu perfil (opcionalmente adicionando seus níveis de risco e palavras-guia personalizadas):

```yaml
- insert:
    - id: dsh-hazplan-check
      name: dsh-hazplan-check
      config:
        riskLevels: [高, 中, 低]
        guideWords: [无, 多, 少, 伴随, 部分, 相反, 异常]
```

3. Verifique o registro e execute o exemplo incluído (execute `pnpm run build` primeiro para gerar `lib/`):

```sh
dsh --profile <name> --dump-config | grep 'dsh-hazplan-check'
node samples/quickstart/run.mjs
```

Resumo de saída esperado: `hazplan_check: 1 issue(s) — error 0, warn 1, info 0` e `skipped: 1` (conforme `samples/quickstart/expected/result.json`). Desinstale com `dsh plugin --profile <name> remove dsh-hazplan-check`.

## Principais recursos

- **Sete regras para qualidade de planilhas HAZOP**: Verifica campos obrigatórios de problema e causa (`HZ-001`), registro de nós (`HZ-002`), palavras-guia padrão Tabela 1/2 ou personalizadas (`HZ-003`), rastreabilidade de elementos (`HZ-004`), níveis de risco da organização (`HZ-005`), assunto do estudo no cabeçalho (`HZ-006`) e derivação de desvios (`HZ-007`).
- **Correspondência normalizada de desvios**: `HZ-007` remove espaços e conectores comuns (`+`, `、`, `/`, `-`, `—`, `的`, `：`) em qualquer ordem para detectar rapidamente erros de copiar e colar entre linhas.
- **Reconhecimento bilíngue de colunas**: Reconhece cabeçalhos sem diferenciar maiúsculas/minúsculas ignorando espaços, sublinhados e hífens (por exemplo, `Guide Word`, `guide_word`, `guideword`) para exportações comerciais de HAZOP.
- **Omissões explícitas e segurança somente leitura**: Colunas ausentes ou listas não configuradas se autorregistram em `skipped`; execução pura em memória sem rede ou chamadas a modelos, com `warnings` não fatais de análise.

## Como funciona

As planilhas são analisadas via `parseMaterial()` em `WorksheetInput`, avaliadas linha por linha em seis regras de linha mais a regra de cabeçalho `HZ-006`, e projetadas via `buildView()` em `issues[]` e `skipped[]`.

![dsh-hazplan-check matrix and flow](docs/assets/dsh-hazplan-check-flow-v5-light.svg)

## Comandos, ferramentas e UI

- **Ferramenta**: `hazplan_check` (funciona nos modos `native` e `ptc`; `ptc` é recomendado para lotes de várias planilhas; esquema completo e lista de regras em [docs/configuration.md](docs/configuration.md)).
- **UI**: Renderiza diretamente no cartão de ferramenta do host DSH sem registrar slots de cliente, comandos slash ou rotas HTTP.

## Configuração

Todas as sete chaves do plugin (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `riskLevels`, `guideWords`, `timeoutMs`) e quatro chaves de regra estão documentadas em [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-hazplan-check
      name: dsh-hazplan-check
      config:
        onlyRules: [HZ-001, HZ-002, HZ-003, HZ-007]
        riskLevels: [高, 中, 低]
```

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: Plugin ESM puramente local e somente leitura (`network: false`, `writes: []`) que lê apenas a planilha especificada pelo usuário sem tráfego de saída, chamadas a modelos ou gravação de arquivos.
- **Escopo de engenharia**: Verifica apenas completude da planilha e consistência literal de derivação — nunca avalia granularidade de nós, precisão da classificação de risco, validade de processo de um desvio ou adequação das salvaguardas.
- **Cabeçalhos opcionais e listas personalizadas**: `riskLevels` (`HZ-005`) vem vazio e se registra em `skipped` até ser configurado; planilhas sem cabeçalho podem definir `requireHeader: false` em `HZ-006`.

## Compatibilidade

- **Host e runtime**: DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0`, Node.js `>=24.9.0 <25` e `pnpm@11.7.0`.
- **Histórico**: Consulte [CHANGELOG.md](CHANGELOG.md).

## Extensões e uso avançado

- **Matrizes de risco e palavras-guia personalizadas**: Configure `riskLevels` e `guideWords` pré-declaradas diretamente em `cordis.yml`, ou copie `rules/hazplan-check.yaml` para adaptar `requiredFields` de `HZ-001` via `rulesFile`.
- **Auditoria em lote**: Combine o modo `ptc` com um orçamento `timeoutMs` ajustado para auditar várias planilhas de unidade em uma única sessão.

## Perguntas frequentes

**Ele detecta 「No Flow」 quando o parâmetro é 「Temperature」 e a palavra-guia é 「No」?**
Sim. Quando as três colunas estão presentes, `HZ-007` verifica se o texto do desvio contém a combinação parâmetro + palavra-guia em qualquer ordem e aponta divergências típicas de copiar e colar.

**`HZ-005` passa silenciosamente se `riskLevels` estiver vazio?**
Não. Como a norma não prescreve uma escala única de risco, uma lista `riskLevels` vazia faz `HZ-005` se reportar em `skipped`.

**Por que uma palavra-guia personalizada acionou `HZ-003`?**
Por padrão, `HZ-003` verifica o vocabulário padrão Tabela 1/2. Adicione qualquer palavra-guia personalizada pré-declarada a `guideWords` na sua configuração para que apenas termos não listados sejam sinalizados.

## Ecossistema e interoperabilidade

Parte da família de plugins DeepSeek Harness de [PerryLink](https://github.com/PerryLink), combinando com `dsh-hazchem-check`, `dsh-hidden-risk-map` e `dsh-emergency-plan`. Veja todos os 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa checagem de tipos, testes Vitest, guardas de citação (`check:citations`), sincronização de README, verificação autocontida e checagem de lockfile. Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
