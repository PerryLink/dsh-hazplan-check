# dsh-hazplan-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Complemento local sin conexión de solo lectura
<!-- automd:compat -->

> **Aviso normativo P0 (2026-05-01)**: La *Ley de Seguridad de Productos Químicos Peligrosos de la RPC* (Orden Presidencial n.º 64) entró en vigor el 2026-05-01, sustituyendo al antiguo *Reglamento de Gestión de Seguridad de Productos Químicos Peligrosos*. Verifica las normas de aplicación pertinentes antes de su uso.

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **6,079** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-hazplan-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-hazplan-check` es un complemento de solo lectura y sin conexión para DeepSeek Harness (DSH) dirigido a ingenieros de seguridad de procesos y equipos de estudio HAZOP. Lee una hoja de trabajo HAZOP en JSON o YAML (admite encabezados en chino e inglés) y la verifica frente a `rules/hazplan-check.yaml` (`HZ-001`–`HZ-007`) para comprobar columnas obligatorias, trazabilidad de nodos, vocabularios de palabras guía, elementos de proceso, niveles de riesgo de la organización, asunto del estudio en el encabezado y coherencia literal de desviación entre parámetro y palabra guía.

![dsh-hazplan-check tool card screenshot](docs/assets/dsh-hazplan-check-tool-card-2026-12-14.png)

## Inicio rápido

1. Instala el complemento:

```sh
dsh plugin --profile <name> add dsh-hazplan-check
```

2. Habilítalo en tu parche de perfil (añadiendo opcionalmente tus niveles de riesgo y palabras guía personalizadas):

```yaml
- insert:
    - id: dsh-hazplan-check
      name: dsh-hazplan-check
      config:
        riskLevels: [高, 中, 低]
        guideWords: [无, 多, 少, 伴随, 部分, 相反, 异常]
```

3. Verifica el registro y ejecuta el ejemplo incluido (ejecuta primero `pnpm run build` para generar `lib/`):

```sh
dsh --profile <name> --dump-config | grep 'dsh-hazplan-check'
node samples/quickstart/run.mjs
```

Resumen de salida esperado: `hazplan_check: 1 issue(s) — error 0, warn 1, info 0` y `skipped: 1` (según `samples/quickstart/expected/result.json`). Para desinstalar, usa `dsh plugin --profile <name> remove dsh-hazplan-check`.

## Capacidades principales

- **Siete reglas para la calidad de hojas HAZOP**: Comprueba campos obligatorios de problema y causa (`HZ-001`), registro de nodos (`HZ-002`), palabras guía estándar Tabla 1/2 o personalizadas (`HZ-003`), trazabilidad de elementos (`HZ-004`), niveles de riesgo de la organización (`HZ-005`), asunto del estudio en el encabezado (`HZ-006`) y derivación de desviaciones (`HZ-007`).
- **Coincidencia normalizada de desviaciones**: `HZ-007` elimina espacios y conectores comunes (`+`, `、`, `/`, `-`, `—`, `的`, `：`) en cualquier orden para detectar rápidamente errores de copia y pega entre filas.
- **Reconocimiento bilingüe de columnas**: Reconoce encabezados sin distinguir mayúsculas/minúsculas e ignorando espacios, guiones bajos y guiones (por ejemplo, `Guide Word`, `guide_word`, `guideword`) para exportaciones comerciales de HAZOP.
- **Omisiones explícitas y seguridad de solo lectura**: Las columnas ausentes o listas no configuradas se registran en `skipped`; ejecución pura en memoria sin red ni llamadas a modelos, con `warnings` no fatales de análisis.

## Cómo funciona

Las hojas se analizan con `parseMaterial()` en `WorksheetInput`, se evalúan fila por fila mediante seis reglas de fila más la regla de encabezado `HZ-006`, y se proyectan con `buildView()` en `issues[]` y `skipped[]`.

![dsh-hazplan-check matrix and flow](docs/assets/dsh-hazplan-check-flow-v5-light.svg)

## Comandos, herramientas e interfaz

- **Herramienta**: `hazplan_check` (funciona en modos `native` y `ptc`; se recomienda `ptc` para lotes de varias hojas; esquema completo y lista de reglas en [docs/configuration.md](docs/configuration.md)).
- **Interfaz**: Se renderiza directamente en la tarjeta de herramienta del host DSH sin registrar ranuras de cliente, comandos de barra ni rutas HTTP.

## Configuración

Las siete claves de complemento (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `riskLevels`, `guideWords`, `timeoutMs`) y cuatro claves de regla están documentadas en [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-hazplan-check
      name: dsh-hazplan-check
      config:
        onlyRules: [HZ-001, HZ-002, HZ-003, HZ-007]
        riskLevels: [高, 中, 低]
```

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: Complemento ESM puramente local y de solo lectura (`network: false`, `writes: []`) que lee únicamente la hoja indicada por el usuario sin tráfico saliente, llamadas a modelos ni escritura de archivos.
- **Alcance de ingeniería**: Verifica solo la integridad de la hoja y la coherencia literal de derivación; nunca evalúa granularidad de nodos, precisión de calificación de riesgo, validez de proceso de una desviación ni idoneidad de salvaguardas.
- **Encabezados opcionales y listas personalizadas**: `riskLevels` (`HZ-005`) viene vacío y se registra en `skipped` hasta configurarse; las hojas sin encabezado pueden fijar `requireHeader: false` en `HZ-006`.

## Compatibilidad

- **Host y entorno de ejecución**: DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0`, Node.js `>=24.9.0 <25` y `pnpm@11.7.0`.
- **Historial**: Consulta [CHANGELOG.md](CHANGELOG.md).

## Extensiones y uso avanzado

- **Matrices de riesgo y palabras guía personalizadas**: Configura `riskLevels` y `guideWords` predeclaradas directamente en `cordis.yml`, o copia `rules/hazplan-check.yaml` para adaptar `requiredFields` de `HZ-001` mediante `rulesFile`.
- **Auditoría por lotes**: Combina el modo `ptc` con un presupuesto `timeoutMs` ajustado para auditar varias hojas de unidad en una sola sesión.

## Preguntas frecuentes

**¿Puede detectar 「No Flow」 cuando el parámetro es 「Temperature」 y la palabra guía es 「No」?**
Sí. Cuando están presentes las tres columnas, `HZ-007` comprueba que el texto de desviación contenga la combinación de parámetro + palabra guía en cualquier orden y señala desajustes típicos de copia y pega.

**¿`HZ-005` se aprueba en silencio si `riskLevels` está vacío?**
No. Como el estándar no prescribe una única escala de riesgo, una lista `riskLevels` vacía hace que `HZ-005` se registre en `skipped`.

**¿Por qué una palabra guía personalizada activó `HZ-003`?**
Por defecto `HZ-003` comprueba el vocabulario estándar Tabla 1/2. Añade cualquier palabra guía personalizada predeclarada a `guideWords` en tu configuración para que solo se marquen términos no listados.

## Ecosistema e interoperabilidad

Forma parte de la familia de complementos DeepSeek Harness de [PerryLink](https://github.com/PerryLink) y se combina con `dsh-hazchem-check`, `dsh-hidden-risk-map` y `dsh-emergency-plan`. Explora los 99 complementos en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta verificación de tipos, pruebas Vitest, controles de citas (`check:citations`), sincronización de README, verificación autocontenida y control del archivo lock. Licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
