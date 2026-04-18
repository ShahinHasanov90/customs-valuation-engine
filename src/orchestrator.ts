import { NoValuationMethodError } from './errors.js';
import { ComputedMethod } from './methods/computed.js';
import { DeductiveMethod } from './methods/deductive.js';
import { FallbackMethod } from './methods/fallback.js';
import { IdenticalGoodsMethod } from './methods/identicalGoods.js';
import { ValuationMethodHandler } from './methods/method.js';
import { SimilarGoodsMethod } from './methods/similarGoods.js';
import { TransactionValueMethod } from './methods/transactionValue.js';
import {
  AuditEntry,
  Consignment,
  Valuation,
  ValuationMethod,
  validateConsignment
} from './types.js';

export class ValuationOrchestrator {
  private readonly chain: ValuationMethodHandler[];

  constructor(chain?: ValuationMethodHandler[]) {
    this.chain = chain ?? [
      new TransactionValueMethod(),
      new IdenticalGoodsMethod(),
      new SimilarGoodsMethod(),
      new DeductiveMethod(),
      new ComputedMethod(),
      new FallbackMethod()
    ];
  }

  value(input: Consignment | unknown): Valuation {
    const consignment =
      typeof input === 'object' && input !== null && 'id' in input
        ? (input as Consignment)
        : validateConsignment(input);

    const trail: AuditEntry[] = [];

    for (const handler of this.chain) {
      const check = handler.canHandle(consignment);
      if (!check.applicable) {
        trail.push({
          method: handler.method,
          accepted: false,
          reason: check.reason
        });
        continue;
      }
      const result = handler.value(consignment);
      return {
        ...result,
        auditTrail: [...trail, ...result.auditTrail]
      };
    }

    throw new NoValuationMethodError();
  }

  valueWith(method: ValuationMethod, input: Consignment): Valuation {
    const handler = this.chain.find((h) => h.method === method);
    if (!handler) {
      throw new NoValuationMethodError();
    }
    const check = handler.canHandle(input);
    if (!check.applicable) {
      throw new NoValuationMethodError();
    }
    return handler.value(input);
  }
}
