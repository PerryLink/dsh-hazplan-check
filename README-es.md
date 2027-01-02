# dsh-hazplan-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local sin conexión y de solo lectura
<!-- /automd:compat -->

> **Aviso regulatorio P0 (2026-05-01)**: La *Ley de Seguridad de Productos Químicos Peligrosos de la RPC* (Orden Presidencial n.º 64) entró en vigor el 2026-05-01, derogando el antiguo *Reglamento de Gestión de Seguridad de Productos Químicos Peligrosos*. Verifique las normas de aplicación vigentes antes de su uso.

## Descripción general

`dsh-hazplan-check` es un plugin local, sin conexión y de solo lectura para DeepSeek Harness (DSH), diseñado para ingenieros de seguridad de procesos y equipos HAZOP. Lee hojas de trabajo HAZOP en formato JSON o YAML (con encabezados en chino o inglés) y evalúa `rules/hazplan-check.yaml` (`HZ-001`–`HZ-007`) fila por fila: columnas obligatorias, trazabilidad de nodos, vocabulario de palabras guía, elementos del proceso, niveles de riesgo de la organización, encabezado de objeto de estudio y consistencia literal de la derivación parámetro + palabra guía.

![Captura de tarjeta de herramienta dsh-hazplan-check](docs/assets/dsh-hazplan-check-tool-card-2026-12-14.png)

## Inicio rápido

1. Instala el plugin:

```sh
dsh plugin --profile <name> add dsh-hazplan-check
```

### Prueba esto primero tras instalar

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Muestra incluida: `samples/quickstart/input/HZ-001-unsafe.json`)*

2. Actívalo en tu profile patch (opcionalmente configurando niveles de riesgo y palabras guía personalizadas):

```yaml
- insert:
    - id: dsh-hazplan-check
      name: dsh-hazplan-check
      config:
        riskLevels: [高, 中, 低]
        guideWords: [无, 多, 少, 伴随, 部分, 相反, 异常]
```

3. Verifica el registro y ejecuta la muestra incluida (ejecuta antes `pnpm run build` para generar `lib/`):

```sh
# macOS / Linux
dsh --profile <name> --dump-config | grep 'dsh-hazplan-check'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-hazplan-check'
node samples/quickstart/run.mjs
```

**Ejemplo de primer mensaje:** *"Revisa mi hoja de trabajo HAZOP con `dsh-hazplan-check` y enumera las anomalías de palabras guía y niveles de riesgo."*

Resumen esperado: `hazplan_check: 1 issue(s) — error 0, warn 1, info 0` y `skipped: 1` (coincide con `samples/quickstart/expected/result.json`). Para desinstalar: `dsh plugin --profile <name> remove dsh-hazplan-check`.

## Capacidades principales

- **Siete reglas para la calidad de hojas HAZOP**: Verifica columnas obligatorias de problema y causa (`HZ-001`), registro de nodos (`HZ-002`), palabras guía estándar Tabla 1/2 o personalizadas (`HZ-003`), trazabilidad de elementos (`HZ-004`), niveles de riesgo organizativos (`HZ-005`), sujeto del estudio en encabezado (`HZ-006`) y derivación de desviaciones (`HZ-007`).
- **Coincidencia normalizada de desviaciones**: `HZ-007` ignora espacios y conectores comunes (`+`, `、`, `/`, `-`, `—`, `的`, `：`) en ambos órdenes para detectar rápidamente errores de copiar y pegar entre filas.
- **Reconocimiento bilingüe de columnas**: Comparación insensible a mayúsculas que ignora espacios, guiones bajos y guiones (p. ej., `Guide Word`, `guide_word`, `guideword`) para exportaciones comerciales de HAZOP.
- **Omisiones explícitas y seguridad de solo lectura**: Las columnas faltantes o listas sin configurar aparecen en `skipped`; ejecución pura en memoria sin red, sin llamadas a modelos y con `warnings` no fatales.

## Cómo funciona

Las hojas se analizan mediante `parseMaterial()` a `WorksheetInput`, se evalúan fila por fila con seis reglas de fila más la regla de encabezado `HZ-006`, y `buildView()` proyecta `issues[]` y `skipped[]`.

![Matriz y flujo de dsh-hazplan-check](docs/assets/dsh-hazplan-check-flow-v5-light.svg)

## Comandos, herramientas e interfaz

- **Herramienta**: `hazplan_check` (compatible con modos `native` y `ptc`; se recomienda `ptc` para lotes de varias hojas; esquema completo en [docs/configuration.md](docs/configuration.md)).
- **Interfaz**: Se muestra directamente en la tarjeta de herramienta del host DSH sin registrar slots de cliente, comandos slash ni rutas HTTP.

## Configuración

Las siete claves del plugin (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `riskLevels`, `guideWords`, `timeoutMs`) y cuatro claves de regla están documentadas en [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-hazplan-check
      name: dsh-hazplan-check
      config:
        onlyRules: [HZ-001, HZ-002, HZ-003, HZ-007]
        riskLevels: [高, 中, 低]
```

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: Plugin ESM puramente local y de solo lectura (`network: false`, `writes: []`) que solo lee la hoja indicada sin tráfico saliente, llamadas a modelos ni escritura de archivos.
- **Alcance de ingeniería**: Verifica únicamente la integridad de columnas y la consistencia literal de derivación; no evalúa la granularidad de nodos, la precisión de la calificación de riesgo, la validez de proceso ni la suficiencia de salvaguardas.
- **Encabezados opcionales y listas personalizadas**: `riskLevels` (`HZ-005`) viene vacío y se registra en `skipped` hasta configurarse; en hojas sin encabezado puede usarse `requireHeader: false` en `HZ-006`.

## Compatibilidad

- **Host y entorno**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1` y `pnpm@11.28.5`.
- **Historial**: Consulta [CHANGELOG.md](CHANGELOG.md).

## Extensiones y uso avanzado

- **Matrices de riesgo y palabras guía personalizadas**: Configura `riskLevels` y `guideWords` predeclaradas directamente, o copia `rules/hazplan-check.yaml` para adaptar `requiredFields` de `HZ-001` vía `rulesFile`.
- **Auditoría por lotes**: Combina el modo `ptc` con un presupuesto `timeoutMs` ajustado para auditar varias hojas de unidades en una sola sesión.

## FAQ

**¿Detecta «Sin flujo» cuando el parámetro es «Temperatura» y la palabra guía es «Sin»?**
Sí. Cuando existen las tres columnas, `HZ-007` comprueba que la desviación contenga la combinación de parámetro y palabra guía en cualquier orden, detectando errores de copiar y pegar.

**¿`HZ-005` aprobará en silencio si `riskLevels` está vacío?**
No. Como el estándar no fija una única escala de riesgo, una lista `riskLevels` vacía hace que `HZ-005` se reporte explícitamente en `skipped`.

**¿Por qué una palabra guía personalizada activó `HZ-003`?**
Por defecto `HZ-003` valida contra la Tabla 1/2 estándar. Añade tus palabras guía predeclaradas a `guideWords` en la configuración.

## Ecosistema e interoperabilidad

Parte de la familia de plugins DeepSeek Harness de PerryLink, combinable con `dsh-hazchem-check`, `dsh-hidden-risk-map` y `dsh-emergency-plan`. Consulta el catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta comprobación de tipos, pruebas Vitest, guardia de citas (`check:citations`), sincronización de README, verificación autocontenida y verificación del lockfile. Licencia [Apache-2.0](LICENSE).
