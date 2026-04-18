import { Consignment, Valuation, ValuationMethod } from '../types.js';
import {
  ApplicabilityResult,
  ValuationMethodHandler,
  invoiceTotal
} from './method.js';

export class DeductiveMethod implements ValuationMethodHandler {
  readonly method = ValuationMethod.DEDUCTIVE;

  canHandle(c: Consignment): ApplicabilityResult {
    if (!c.deductive) {
      return {
        applicable: false,
        reason: 'Deductive inputs (unit resale price and deductions) not supplied'
      };
    }
    if (c.deductive.unitResalePrice <= 0 || c.deductive.unitsSold <= 0) {
      return {
        applicable: false,
        reason: 'Deductive inputs invalid: resale price or units sold non-positive'
      };
    }
    return { applicable: true, reason: 'Deductive inputs present' };
  }

  value(c: Consignment): Valuation {
    const d = c.deductive!;
    const gross = d.unitResalePrice * d.unitsSold;
    const deductions =
      d.deductibleCommission + d.deductibleTransport + d.deductibleDuties;
    const assessableValue = Math.max(0, gross - deductions);
    return {
      consignmentId: c.id,
      method: this.method,
      currency: c.currency,
      invoiceTotal: invoiceTotal(c),
      assessableValue: round2(assessableValue),
      adjustments: [],
      auditTrail: [
        {
          method: this.method,
          accepted: true,
          reason: `Resale gross ${gross} less deductions ${deductions}`
        }
      ]
    };
  }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
