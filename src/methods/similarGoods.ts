import { Consignment, Valuation, ValuationMethod } from '../types.js';
import {
  ApplicabilityResult,
  ValuationMethodHandler,
  invoiceTotal
} from './method.js';

export class SimilarGoodsMethod implements ValuationMethodHandler {
  readonly method = ValuationMethod.SIMILAR_GOODS;

  canHandle(c: Consignment): ApplicabilityResult {
    const comps = (c.comparables ?? []).filter(
      (x) => x.method === ValuationMethod.SIMILAR_GOODS
    );
    if (comps.length === 0) {
      return {
        applicable: false,
        reason: 'No comparable sales of similar goods supplied'
      };
    }
    return {
      applicable: true,
      reason: `Found ${comps.length} similar-goods comparable(s)`
    };
  }

  value(c: Consignment): Valuation {
    const comps = (c.comparables ?? []).filter(
      (x) => x.method === ValuationMethod.SIMILAR_GOODS
    );
    const lowest = comps.reduce(
      (min, x) => (x.assessableValue < min.assessableValue ? x : min),
      comps[0]!
    );
    return {
      consignmentId: c.id,
      method: this.method,
      currency: c.currency,
      invoiceTotal: invoiceTotal(c),
      assessableValue: lowest.assessableValue,
      adjustments: [],
      auditTrail: [
        {
          method: this.method,
          accepted: true,
          reason: `Similar-goods comparable ${lowest.reference} @ ${lowest.date}`
        }
      ]
    };
  }
}
