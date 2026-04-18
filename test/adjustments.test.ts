import { describe, expect, it } from 'vitest';
import { assistAdjustments } from '../src/adjustments/assists.js';
import { commissionAdjustments } from '../src/adjustments/commissions.js';
import { freightAdjustment } from '../src/adjustments/freight.js';
import { insuranceAdjustment } from '../src/adjustments/insurance.js';
import { royaltyAdjustments } from '../src/adjustments/royalties.js';
import { Consignment, Incoterm } from '../src/types.js';

function c(overrides: Partial<Consignment> = {}): Consignment {
  return {
    id: 'X',
    incoterm: Incoterm.FOB,
    originCountry: 'DE',
    destinationCountry: 'AZ',
    currency: 'EUR',
    lines: [{ sku: 'A', description: 'A', quantity: 1, unitPrice: 100 }],
    freight: 0,
    insurance: 0,
    royalties: [],
    assists: [],
    commissions: { selling: 0, buying: 0 },
    discounts: 0,
    relatedParties: false,
    ...overrides
  };
}

describe('Adjustment builders', () => {
  it('freight is added when non-zero and FOB', () => {
    const a = freightAdjustment(c({ freight: 150 }));
    expect(a?.amount).toBe(150);
  });

  it('freight is zeroed under CIF', () => {
    const a = freightAdjustment(c({ freight: 150, incoterm: Incoterm.CIF }));
    expect(a?.amount).toBe(0);
  });

  it('insurance is added when non-zero and CFR', () => {
    const a = insuranceAdjustment(
      c({ insurance: 40, incoterm: Incoterm.CFR })
    );
    expect(a?.amount).toBe(40);
  });

  it('royalties flagged conditionOfSale=false produce zero amount', () => {
    const a = royaltyAdjustments(
      c({
        royalties: [
          { description: 'brand', amount: 80, conditionOfSale: false },
          { description: 'patent', amount: 120, conditionOfSale: true }
        ]
      })
    );
    expect(a).toHaveLength(2);
    expect(a[0]!.amount).toBe(0);
    expect(a[1]!.amount).toBe(120);
  });

  it('assists are always added at stated value', () => {
    const a = assistAdjustments(
      c({
        assists: [
          { description: 'tooling', value: 500, kind: 'tools' },
          { description: 'design', value: 200, kind: 'engineering' }
        ]
      })
    );
    expect(a.reduce((s, x) => s + x.amount, 0)).toBe(700);
  });

  it('selling commission is added, buying commission is excluded', () => {
    const a = commissionAdjustments(
      c({ commissions: { selling: 50, buying: 30 } })
    );
    const selling = a.find((x) => x.kind === 'SELLING_COMMISSION');
    const buying = a.find((x) => x.kind === 'BUYING_COMMISSION');
    expect(selling?.amount).toBe(50);
    expect(buying?.amount).toBe(0);
  });
});
