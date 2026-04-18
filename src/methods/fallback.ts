import { Consignment, Valuation, ValuationMethod } from '../types.js';
import {
  ApplicabilityResult,
  ValuationMethodHandler,
  invoiceTotal
} from './method.js';

export class FallbackMethod implements ValuationMethodHandler {
  readonly method = ValuationMethod.FALLBACK;

  canHandle(c: Consignment): ApplicabilityResult {
    if (invoiceTotal(c) <= 0) {
      return {
        applicable: false,
        reason: 'No invoice data available to fall back on'
      };
    }
    return {
      applicable: true,
      reason: 'Fallback method applied using reasonable means (Article 7)'
    };
  }

  value(c: Consignment): Valuation {
    const invTotal = invoiceTotal(c);
    const uplift = 0.1;
    const assessableValue = invTotal * (1 + uplift);
    return {
      consignmentId: c.id,
      method: this.method,
      currency: c.currency,
      invoiceTotal: invTotal,
      assessableValue: round2(assessableValue),
      adjustments: [],
      auditTrail: [
        {
          method: this.method,
          accepted: true,
          reason: `Fallback: invoice total uplifted by ${uplift * 100}% as reasonable means`
        }
      ]
    };
  }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
