import { Adjustment, AdjustmentKind, Consignment } from '../types.js';
import { needsInsuranceAddition } from './incotermRules.js';

export function insuranceAdjustment(consignment: Consignment): Adjustment | null {
  if (consignment.insurance === 0) return null;
  if (!needsInsuranceAddition(consignment.incoterm)) {
    return {
      kind: AdjustmentKind.INSURANCE,
      amount: 0,
      note: `Insurance already included under ${consignment.incoterm}; not added again`
    };
  }
  return {
    kind: AdjustmentKind.INSURANCE,
    amount: consignment.insurance,
    note: `Insurance to place of importation (${consignment.incoterm})`
  };
}
