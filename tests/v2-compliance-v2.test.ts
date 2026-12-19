import { describe, it, expect } from 'vitest';
import { runHazplanCheckV2 } from '../src/v2-compliance-v2.js';

describe('dsh-hazplan-check v2 compliance', () => {
  it('blocks plan without licensed disposal vendor', () => {
    const res = runHazplanCheckV2(
      { docId: 'HP-1', text: 'Annual waste plan', fields: { licensedDisposalVendor: false } },
      undefined,
      { asOfDate: '2026-06-01' },
    );
    expect(res.passedDeterministicGate).toBe(false);
    expect(res.deterministicFindings[0]?.ruleId).toBe('HAZPLAN-PERMIT-01');
  });
});
