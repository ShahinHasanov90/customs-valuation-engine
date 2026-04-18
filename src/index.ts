export {
  Incoterm,
  ValuationMethod,
  AdjustmentKind,
  consignmentSchema,
  validateConsignment
} from './types.js';

export type {
  InvoiceLine,
  Consignment,
  Valuation,
  Adjustment,
  AuditEntry,
  Royalty,
  Assist,
  Commissions,
  ComparableSale,
  DeductiveInputs,
  ComputedInputs
} from './types.js';

export { ValuationOrchestrator } from './orchestrator.js';

export { TransactionValueMethod } from './methods/transactionValue.js';
export { IdenticalGoodsMethod } from './methods/identicalGoods.js';
export { SimilarGoodsMethod } from './methods/similarGoods.js';
export { DeductiveMethod } from './methods/deductive.js';
export { ComputedMethod } from './methods/computed.js';
export { FallbackMethod } from './methods/fallback.js';

export type {
  ValuationMethodHandler,
  ApplicabilityResult
} from './methods/method.js';

export {
  inclusionFor,
  needsFreightAddition,
  needsInsuranceAddition
} from './adjustments/incotermRules.js';
export type { IncotermInclusion } from './adjustments/incotermRules.js';

export { freightAdjustment } from './adjustments/freight.js';
export { insuranceAdjustment } from './adjustments/insurance.js';
export { royaltyAdjustments } from './adjustments/royalties.js';
export { assistAdjustments } from './adjustments/assists.js';
export { commissionAdjustments } from './adjustments/commissions.js';

export {
  ValuationError,
  MethodNotApplicableError,
  NoValuationMethodError,
  InvalidConsignmentError
} from './errors.js';
