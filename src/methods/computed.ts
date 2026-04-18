import { Consignment, Valuation, ValuationMethod } from '../types.js';
import {
  ApplicabilityResult,
  ValuationMethodHandler,
  invoiceTotal
} from './method.js';

export class ComputedMethod implements ValuationMethodHandler {
  readonly method = ValuationMethod.COMPUTED;

  canHandle(c: Consignment): ApplicabilityResult {
    if (!c.computed) {
      return {
        applicable: false,
        reason: 'Computed-method cost breakdown not supplied'
      };
    }
    return { applicable: true, reason: 'Computed cost breakdown available' };
  }

  value(c: Consignment): Valuation {
    const cp = c.computed!;
    const assessableValue =
      cp.materialsAndFabrication +
      cp.profitAndGeneralExpenses +
      cp.transportToPort +
      cp.loadingCharges;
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
          reason: 'Sum of cost, profit, transport and loading (Article 6)'
        }
      ]
    };
  }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
