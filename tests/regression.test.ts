import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { parseMaterial } from '../src/parse.ts'
import { runCheck } from '../src/check.ts'
import type { Ruleset } from '../src/shared/rules.ts'

const here = dirname(fileURLToPath(import.meta.url))
const rulesPath = join(here, '..', 'rules', 'hazplan-check.yaml')

async function loadPack(): Promise<Ruleset> {
  return loadRuleset(await readFile(rulesPath, 'utf8'))
}

function runOptions(overrides: { disabledRules?: string[]; onlyRules?: string[] } = {}) {
  return {
    plugin: 'dsh-hazplan-check',
    checkedAt: '2026-12-14T00:00:00.000Z',
    disabledRules: overrides.disabledRules ?? [],
    onlyRules: overrides.onlyRules ?? [],
  }
}

async function run(material: unknown, overrides: Parameters<typeof runOptions>[0] = {}, ruleset?: Ruleset) {
  const pack = ruleset ?? (await loadPack())
  return runCheck(parseMaterial(JSON.stringify(material), 'inline'), pack, runOptions(overrides))
}

const CHINESE_ROW = {
  节点: '反应器',
  工艺参数: '流量',
  引导词: '无',
  偏差: '无流量',
  原因: '泵故障',
  风险等级: '中',
}

const ENGLISH_ROW = {
  Node: 'N1',
  Parameter: 'Flow',
  'Guide Word': 'No',
  Deviation: 'No Flow',
  Causes: 'pump failure',
  Consequences: 'overflow',
}

describe('regression: aliases, rule values and rule selection', () => {
  it('accepts alias columns in HZ-001', async () => {
    const report = await run({ subject: 'x', rows: [ENGLISH_ROW] }, { onlyRules: ['HZ-001'] })
    expect(report.issues.filter((issue) => issue.ruleId === 'HZ-001')).toHaveLength(0)
  })

  it('recognises alias columns in HZ-004', async () => {
    const report = await run({ subject: 'x', rows: [ENGLISH_ROW] }, { onlyRules: ['HZ-004'] })
    expect(report.issues.filter((issue) => issue.ruleId === 'HZ-004')).toHaveLength(0)
    expect(
      report.skipped.some((entry) => entry.rule === 'HZ-004' && entry.reason.includes('既没有偏差列')),
    ).toBe(false)
  })

  it('does not execute a disabled rule', async () => {
    const report = await run({ subject: 'x', rows: [{ ...CHINESE_ROW, 原因: '' }] }, { disabledRules: ['HZ-001'] })
    expect(report.issues.filter((issue) => issue.ruleId === 'HZ-001')).toHaveLength(0)
    expect(report.skipped.some((entry) => entry.rule === 'HZ-001')).toBe(true)
  })

  it('runs only the selected rule', async () => {
    const report = await run({ subject: 'x', rows: [CHINESE_ROW] }, { onlyRules: ['HZ-001'] })
    expect(report.issues.every((issue) => issue.ruleId === 'HZ-001')).toBe(true)
  })

  it('uses the rule pack values for HZ-005 when no config value is given', async () => {
    const pack = await loadPack()
    const ruleset: Ruleset = {
      ...pack,
      rules: pack.rules.map((rule) => {
        if (rule.id !== 'HZ-005') return rule
        const check = rule.params.check
        return { ...rule, params: { ...rule.params, check: { ...(check as Record<string, unknown>), values: ['高', '中', '低'] } } }
      }),
    }
    const material = { subject: 'x', rows: [{ ...CHINESE_ROW, 风险等级: '极高' }] }
    const report = await run(material, { onlyRules: ['HZ-005'] }, ruleset)
    expect(report.issues.filter((issue) => issue.ruleId === 'HZ-005')).toHaveLength(1)
  })

  it('uses the rule pack values for HZ-003 when no config value is given', async () => {
    const pack = await loadPack()
    const ruleset: Ruleset = {
      ...pack,
      rules: pack.rules.map((rule) => {
        if (rule.id !== 'HZ-003') return rule
        const check = rule.params.check
        return { ...rule, params: { ...rule.params, check: { ...(check as Record<string, unknown>), values: ['无'] } } }
      }),
    }
    const material = { subject: 'x', rows: [{ ...CHINESE_ROW, 引导词: '异常' }] }
    const report = await run(material, { onlyRules: ['HZ-003'] }, ruleset)
    expect(report.issues.filter((issue) => issue.ruleId === 'HZ-003')).toHaveLength(1)
  })
})
