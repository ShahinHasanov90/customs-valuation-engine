import { Adjustment, AdjustmentKind, Consignment } from '../types.js';
import { needsFreightAddition } from './incotermRules.js';

export function freightAdjustment(consignment: Consignment): Adjustment | null {
  if (consignment.freight === 0) return null;
  if (!needsFreightAddition(consignment.incoterm)) {
    return {
      kind: AdjustmentKind.FREIGHT,
      amount: 0,
      note: `Freight already included under ${consignment.incoterm}; not added again`
    };
  }
  return {
    kind: AdjustmentKind.FREIGHT,
    amount: consignment.freight,
    note: `Freight to place of importation (${consignment.incoterm})`
  };
}
