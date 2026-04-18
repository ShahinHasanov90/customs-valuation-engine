import { Consignment, Valuation, ValuationMethod } from '../types.js';

export interface ApplicabilityResult {
  applicable: boolean;
  reason: string;
}

export interface ValuationMethodHandler {
  readonly method: ValuationMethod;
  canHandle(consignment: Consignment): ApplicabilityResult;
  value(consignment: Consignment): Valuation;
}

export function invoiceTotal(consignment: Consignment): number {
  return consignment.lines.reduce(
    (sum, line) => sum + line.quantity * line.unitPrice,
    0
  );
}

export function sumAdjustments(amounts: number[]): number {
  return amounts.reduce((a, b) => a + b, 0);
}
