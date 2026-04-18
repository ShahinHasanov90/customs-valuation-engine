# customs-valuation-engine

A TypeScript library implementing the WCO/WTO customs valuation framework. Given a
`Consignment`, the engine computes the customs value of imported goods according to the
six sequential valuation methods set out in the WTO Valuation Agreement, applies the
standard additions to the Price Actually Paid or Payable (PAPP), and returns a
`Valuation` containing the method used, the assessable value, a breakdown of every
adjustment, and an audit trail of the decisions taken.

## The six methods (WCO precedence)

Methods must be tried in order. The orchestrator will fall back to the next method only
when the current one cannot be applied.

1. **Transaction Value (TV)** — the price actually paid or payable for the goods when
   sold for export, adjusted by the additions in Article 8. Applies when there is a
   bona-fide sale, the price is not subject to conditions or restrictions, and the
   buyer and seller are not related (or the relationship has not influenced the price).
2. **Transaction Value of Identical Goods** — the TV of goods that are the same in all
   respects (physical characteristics, quality, reputation, country of production).
3. **Transaction Value of Similar Goods** — the TV of goods that, while not alike in
   all respects, perform the same functions and are commercially interchangeable.
4. **Deductive Method** — the unit price at which the imported goods are resold in the
   greatest aggregate quantity in the importing country, less commissions, transport,
   insurance, and duties incurred after importation.
5. **Computed Method** — the sum of cost of materials and fabrication, profit and
   general expenses of producers in the country of export, and the cost of freight,
   insurance, and loading/unloading to the port of importation.
6. **Fallback Method** — reasonable means consistent with the principles of the
   Agreement, using data available in the country of importation.

## Additions to the price (Article 8)

- Freight to the place of importation
- Insurance
- Royalties and licence fees related to the goods that the buyer must pay as a
  condition of sale
- Assists (materials, tooling, engineering work supplied by the buyer free of charge)
- Selling commissions (but not buying commissions)
- Packing and container costs
- Proceeds of any subsequent resale that accrue to the seller

## Incoterm handling

The engine is Incoterm-aware. Freight and insurance are included or excluded based on
the delivery term:

- **EXW / FCA / FOB** — freight and insurance to the destination are additions
- **CIF / CIP / DAP / DDP** — freight and insurance already embedded in the invoice
  price and must not be double-counted
- **CFR / CPT** — freight embedded, insurance is an addition

See `src/adjustments/incotermRules.ts` for the full matrix.

## Usage

```ts
import { ValuationOrchestrator, Incoterm } from 'customs-valuation-engine';

const orchestrator = new ValuationOrchestrator();

const valuation = orchestrator.value({
  id: 'CNS-2026-0001',
  incoterm: Incoterm.FOB,
  originCountry: 'DE',
  destinationCountry: 'AZ',
  currency: 'EUR',
  lines: [
    { sku: 'PUMP-12', description: 'Centrifugal pump', quantity: 10, unitPrice: 450 }
  ],
  freight: 320,
  insurance: 45,
  royalties: [{ description: 'Trademark licence', amount: 90 }],
  assists: [],
  commissions: { selling: 50, buying: 0 },
  discounts: 0,
  relatedParties: false
});

console.log(valuation.method);          // 'TRANSACTION_VALUE'
console.log(valuation.assessableValue); // 4505
console.log(valuation.auditTrail);
```

## API

- `ValuationOrchestrator.value(c: Consignment): Valuation` — run the full chain
- `ValuationOrchestrator.valueWith(method, c)` — force a specific method
- Individual method classes live in `src/methods/` and may be used directly

## Development

```
npm install
npm run build
npm test
npm run lint
```

The project uses TypeScript in strict mode, `zod` for runtime validation of consignment
input, `vitest` for tests, and `tsup` for building a dual CJS/ESM bundle.

## References

- WTO Agreement on Implementation of Article VII of the GATT 1994
- WCO Technical Committee on Customs Valuation — Advisory Opinions and Commentaries
- Incoterms 2020 (ICC publication 723E)
