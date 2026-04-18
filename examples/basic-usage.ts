import { Incoterm, ValuationOrchestrator } from '../src/index.js';

const orch = new ValuationOrchestrator();

const valuation = orch.value({
  id: 'CNS-2026-0142',
  incoterm: Incoterm.FOB,
  originCountry: 'DE',
  destinationCountry: 'AZ',
  currency: 'EUR',
  lines: [
    { sku: 'PUMP-12', description: 'Centrifugal pump', quantity: 10, unitPrice: 450 },
    { sku: 'SPARE-03', description: 'Impeller spare', quantity: 20, unitPrice: 35 }
  ],
  freight: 320,
  insurance: 45,
  royalties: [
    { description: 'Trademark licence', amount: 90, conditionOfSale: true }
  ],
  assists: [
    { description: 'Buyer-supplied moulds', value: 200, kind: 'tools' }
  ],
  commissions: { selling: 50, buying: 40 },
  discounts: 100,
  relatedParties: false
});

console.log(`Method used: ${valuation.method}`);
console.log(`Invoice total: ${valuation.invoiceTotal} ${valuation.currency}`);
console.log(`Assessable value: ${valuation.assessableValue} ${valuation.currency}`);
console.log('---');
console.log('Adjustments:');
for (const adj of valuation.adjustments) {
  console.log(`  [${adj.kind}] ${adj.amount} — ${adj.note}`);
}
console.log('---');
console.log('Audit trail:');
for (const entry of valuation.auditTrail) {
  const flag = entry.accepted ? 'OK' : 'skip';
  console.log(`  (${flag}) ${entry.method}: ${entry.reason}`);
}
