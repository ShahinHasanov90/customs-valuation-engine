import { Adjustment, AdjustmentKind, Consignment } from '../types.js';

export function assistAdjustments(consignment: Consignment): Adjustment[] {
  const out: Adjustment[] = [];
  for (const a of consignment.assists) {
    if (a.value <= 0) continue;
    out.push({
      kind: AdjustmentKind.ASSIST,
      amount: a.value,
      note: `Assist (${a.kind ?? 'other'}): ${a.description}`
    });
  }
  return out;
}
