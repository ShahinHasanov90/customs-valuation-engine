import { Adjustment, AdjustmentKind, Consignment } from '../types.js';

export function commissionAdjustments(consignment: Consignment): Adjustment[] {
  const out: Adjustment[] = [];
  if (consignment.commissions.selling > 0) {
    out.push({
      kind: AdjustmentKind.SELLING_COMMISSION,
      amount: consignment.commissions.selling,
      note: 'Selling commission (includable per Art. 8.1(a)(i))'
    });
  }
  if (consignment.commissions.buying > 0) {
    out.push({
      kind: AdjustmentKind.BUYING_COMMISSION,
      amount: 0,
      note: `Buying commission of ${consignment.commissions.buying} excluded from assessable value`
    });
  }
  return out;
}
