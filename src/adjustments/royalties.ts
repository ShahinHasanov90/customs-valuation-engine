import { Adjustment, AdjustmentKind, Consignment } from '../types.js';

export function royaltyAdjustments(consignment: Consignment): Adjustment[] {
  const out: Adjustment[] = [];
  for (const r of consignment.royalties) {
    if (r.amount <= 0) continue;
    const includable = r.conditionOfSale !== false;
    out.push({
      kind: AdjustmentKind.ROYALTY,
      amount: includable ? r.amount : 0,
      note: includable
        ? `Royalty: ${r.description} (condition of sale)`
        : `Royalty: ${r.description} excluded (not a condition of sale)`
    });
  }
  return out;
}
