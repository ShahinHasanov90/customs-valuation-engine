import { describe, expect, it } from 'vitest';
import { ValuationOrchestrator } from '../src/orchestrator.js';
import { Consignment, Incoterm, ValuationMethod } from '../src/types.js';

function base(overrides: Partial<Consignment> = {}): Consignment {
  return {
    id: 'CNS-X',
    incoterm: Incoterm.CIF,
    originCountry: 'TR',
    destinationCountry: 'AZ',
    currency: 'USD',
    lines: [{ sku: 'W1', description: 'W', quantity: 5, unitPrice: 200 }],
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

describe('ValuationOrchestrator', () => {
  const orch = new ValuationOrchestrator();

  it('selects transaction value when applicable', () => {
    const v = orch.value(base());
    expect(v.method).toBe(ValuationMethod.TRANSACTION_VALUE);
    expect(v.assessableValue).toBe(1000);
  });

  it('falls back to identical goods when TV is unavailable', () => {
    const v = orch.value(
      base({
        relatedParties: true,
        priceInfluencedByRelationship: true,
        comparables: [
          {
            method: ValuationMethod.IDENTICAL_GOODS,
            assessableValue: 950,
            reference: 'IMP-11',
            date: '2026-03-01'
          }
        ]
      })
    );
    expect(v.method).toBe(ValuationMethod.IDENTICAL_GOODS);
    expect(v.assessableValue).toBe(950);
  });

  it('falls back to similar goods when identical not available', () => {
    const v = orch.value(
      base({
        restrictionsOnUse: true,
        comparables: [
          {
            method: ValuationMethod.SIMILAR_GOODS,
            assessableValue: 970,
            reference: 'IMP-22',
            date: '2026-03-02'
          }
        ]
      })
    );
    expect(v.method).toBe(ValuationMethod.SIMILAR_GOODS);
  });

  it('falls back to deductive, then computed, then fallback', () => {
    const deductive = orch.value(
      base({
        restrictionsOnUse: true,
        deductive: {
          unitResalePrice: 220,
          unitsSold: 5,
          deductibleCommission: 30,
          deductibleTransport: 20,
          deductibleDuties: 40
        }
      })
    );
    expect(deductive.method).toBe(ValuationMethod.DEDUCTIVE);
    expect(deductive.assessableValue).toBe(1010);

    const computed = orch.value(
      base({
        restrictionsOnUse: true,
        computed: {
          materialsAndFabrication: 700,
          profitAndGeneralExpenses: 150,
          transportToPort: 80,
          loadingCharges: 20
        }
      })
    );
    expect(computed.method).toBe(ValuationMethod.COMPUTED);
    expect(computed.assessableValue).toBe(950);

    const fallback = orch.value(base({ restrictionsOnUse: true }));
    expect(fallback.method).toBe(ValuationMethod.FALLBACK);
    expect(fallback.assessableValue).toBe(1100);
  });

  it('records an audit trail of rejected methods', () => {
    const v = orch.value(base({ restrictionsOnUse: true }));
    const rejections = v.auditTrail.filter((e) => !e.accepted);
    expect(rejections.length).toBeGreaterThanOrEqual(4);
    expect(rejections[0]!.method).toBe(ValuationMethod.TRANSACTION_VALUE);
  });

  it('valueWith forces a specific method when applicable', () => {
    const v = orch.valueWith(ValuationMethod.FALLBACK, base());
    expect(v.method).toBe(ValuationMethod.FALLBACK);
  });
});
