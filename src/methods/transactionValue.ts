import { assistAdjustments } from '../adjustments/assists.js';
import { commissionAdjustments } from '../adjustments/commissions.js';
import { freightAdjustment } from '../adjustments/freight.js';
import { insuranceAdjustment } from '../adjustments/insurance.js';
import { royaltyAdjustments } from '../adjustments/royalties.js';
import {
  Adjustment,
  AdjustmentKind,
  Consignment,
  Valuation,
  ValuationMethod
} from '../types.js';
import {
  ApplicabilityResult,
  ValuationMethodHandler,
  invoiceTotal
} from './method.js';

export class TransactionValueMethod implements ValuationMethodHandler {
  readonly method = ValuationMethod.TRANSACTION_VALUE;

  canHandle(c: Consignment): ApplicabilityResult {
    if (c.lines.length === 0) {
      return { applicable: false, reason: 'No invoice lines' };
    }
    if (invoiceTotal(c) <= 0) {
      return { applicable: false, reason: 'Invoice total is zero or negative' };
    }
    if (c.restrictionsOnUse === true) {
      return {
        applicable: false,
        reason: 'Restrictions on disposition or use affect the value of the goods'
      };
    }
    if (c.priceSubjectToConditions === true) {
      return {
        applicable: false,
        reason: 'Sale is subject to conditions whose value cannot be determined'
      };
    }
    if (c.relatedParties && c.priceInfluencedByRelationship === true) {
      return {
        applicable: false,
        reason: 'Related-party relationship has influenced the price'
      };
    }
    return { applicable: true, reason: 'Transaction value is applicable' };
  }

  value(c: Consignment): Valuation {
    const adjustments: Adjustment[] = [];
    const freight = freightAdjustment(c);
    if (freight) adjustments.push(freight);
    const insurance = insuranceAdjustment(c);
    if (insurance) adjustments.push(insurance);
    adjustments.push(...royaltyAdjustments(c));
    adjustments.push(...assistAdjustments(c));
    adjustments.push(...commissionAdjustments(c));

    if (c.packing && c.packing > 0) {
      adjustments.push({
        kind: AdjustmentKind.PACKING,
        amount: c.packing,
        note: 'Packing and container costs'
      });
    }
    if (c.proceeds && c.proceeds > 0) {
      adjustments.push({
        kind: AdjustmentKind.PROCEEDS,
        amount: c.proceeds,
        note: 'Proceeds of subsequent resale accruing to seller'
      });
    }
    if (c.discounts > 0) {
      adjustments.push({
        kind: AdjustmentKind.DISCOUNT,
        amount: -c.discounts,
        note: 'Trade discount deducted from PAPP'
      });
    }

    const invTotal = invoiceTotal(c);
    const assessableValue =
      invTotal + adjustments.reduce((s, a) => s + a.amount, 0);

    return {
      consignmentId: c.id,
      method: this.method,
      currency: c.currency,
      invoiceTotal: invTotal,
      assessableValue: round2(assessableValue),
      adjustments,
      auditTrail: [
        {
          method: this.method,
          accepted: true,
          reason: 'Transaction value accepted under Article 1'
        }
      ]
    };
  }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
