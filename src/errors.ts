import { ValuationMethod } from './types.js';

export class ValuationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValuationError';
  }
}

export class MethodNotApplicableError extends ValuationError {
  readonly method: ValuationMethod;
  constructor(method: ValuationMethod, reason: string) {
    super(`Method ${method} cannot be applied: ${reason}`);
    this.name = 'MethodNotApplicableError';
    this.method = method;
  }
}

export class NoValuationMethodError extends ValuationError {
  constructor() {
    super('No valuation method could be applied to this consignment');
    this.name = 'NoValuationMethodError';
  }
}

export class InvalidConsignmentError extends ValuationError {
  constructor(message: string) {
    super(`Invalid consignment: ${message}`);
    this.name = 'InvalidConsignmentError';
  }
}
