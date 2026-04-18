import { describe, expect, it } from 'vitest';
import { TransactionValueMethod } from '../src/methods/transactionValue.js';
import { Consignment, Incoterm } from '../src/types.js';

function baseConsignment(overrides: Partial<Consignment> = {}): Consignment {
  return {
    id: 'CNS-1',
    incoterm: Incoterm.FOB,
    originCountry: 'DE',
    destinationCountry: 'AZ',
    currency: 'EUR',
    lines: [
      { sku: 'A', description: 'widget', quantity: 10, unitPrice: 100 }
    ],
    freight: 200,
    insurance: 50,
    royalties: [],
    assists: [],
    commissions: { selling: 0, buying: 0 },
    discounts: 0,
    relatedParties: false,
    ...overrides
  };
}

describe('TransactionValueMethod', () => {
  const method = new TransactionValueMethod();

  it('adds freight and insurance for FOB', () => {
    const v = method.value(baseConsignment());
    expect(v.invoiceTotal).toBe(1000);
    expect(v.assessableValue).toBe(1250);
    const freight = v.adjustments.find((a) => a.kind === 'FREIGHT');
    const insurance = v.adjustments.find((a) => a.kind === 'INSURANCE');
    expect(freight?.amount).toBe(200);
    expect(insurance?.amount).toBe(50);
  });

  it('does not double-count freight or insurance for CIF', () => {
    const v = method.value(baseConsignment({ incoterm: Incoterm.CIF }));
    expect(v.assessableValue).toBe(1000);
  });

  it('adds freight only for CFR', () => {
    const v = method.value(baseConsignment({ incoterm: Incoterm.CFR }));
    expect(v.assessableValue).toBe(1050);
  });

  it('rejects when related-party price is influenced', () => {
    const r = method.canHandle(
      baseConsignment({
        relatedParties: true,
        priceInfluencedByRelationship: true
      })
    );
    expect(r.applicable).toBe(false);
  });

  it('rejects when price is subject to undeterminable conditions', () => {
    const r = method.canHandle(
      baseConsignment({ priceSubjectToConditions: true })
    );
    expect(r.applicable).toBe(false);
  });

  it('includes royalties that are a condition of sale and excludes buying commission', () => {
    const v = method.value(
      baseConsignment({
        incoterm: Incoterm.CIF,
        royalties: [
          { description: 'trademark', amount: 100, conditionOfSale: true }
        ],
        commissions: { selling: 20, buying: 30 }
      })
    );
    expect(v.assessableValue).toBe(1120);
    expect(
      v.adjustments.find((a) => a.kind === 'BUYING_COMMISSION')?.amount
    ).toBe(0);
  });

  it('subtracts discounts from PAPP', () => {
    const v = method.value(
      baseConsignment({ incoterm: Incoterm.CIF, discounts: 100 })
    );
    expect(v.assessableValue).toBe(900);
  });
});
