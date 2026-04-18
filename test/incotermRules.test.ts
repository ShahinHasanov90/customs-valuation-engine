import { describe, expect, it } from 'vitest';
import {
  inclusionFor,
  needsFreightAddition,
  needsInsuranceAddition
} from '../src/adjustments/incotermRules.js';
import { Incoterm } from '../src/types.js';

describe('Incoterm rules', () => {
  it('EXW/FOB require freight and insurance additions', () => {
    for (const t of [Incoterm.EXW, Incoterm.FCA, Incoterm.FAS, Incoterm.FOB]) {
      expect(needsFreightAddition(t)).toBe(true);
      expect(needsInsuranceAddition(t)).toBe(true);
    }
  });

  it('CIF embeds freight and insurance', () => {
    const r = inclusionFor(Incoterm.CIF);
    expect(r.freightIncluded).toBe(true);
    expect(r.insuranceIncluded).toBe(true);
  });

  it('CFR embeds freight but not insurance', () => {
    expect(needsFreightAddition(Incoterm.CFR)).toBe(false);
    expect(needsInsuranceAddition(Incoterm.CFR)).toBe(true);
  });

  it('DAP/DDP embed both freight and insurance', () => {
    for (const t of [Incoterm.DAP, Incoterm.DPU, Incoterm.DDP]) {
      expect(needsFreightAddition(t)).toBe(false);
      expect(needsInsuranceAddition(t)).toBe(false);
    }
  });

  it('CPT embeds freight only', () => {
    expect(needsFreightAddition(Incoterm.CPT)).toBe(false);
    expect(needsInsuranceAddition(Incoterm.CPT)).toBe(true);
  });
});
