import { z } from 'zod';

export enum Incoterm {
  EXW = 'EXW',
  FCA = 'FCA',
  FAS = 'FAS',
  FOB = 'FOB',
  CFR = 'CFR',
  CIF = 'CIF',
  CPT = 'CPT',
  CIP = 'CIP',
  DAP = 'DAP',
  DPU = 'DPU',
  DDP = 'DDP'
}

export enum ValuationMethod {
  TRANSACTION_VALUE = 'TRANSACTION_VALUE',
  IDENTICAL_GOODS = 'IDENTICAL_GOODS',
  SIMILAR_GOODS = 'SIMILAR_GOODS',
  DEDUCTIVE = 'DEDUCTIVE',
  COMPUTED = 'COMPUTED',
  FALLBACK = 'FALLBACK'
}

export enum AdjustmentKind {
  FREIGHT = 'FREIGHT',
  INSURANCE = 'INSURANCE',
  ROYALTY = 'ROYALTY',
  ASSIST = 'ASSIST',
  SELLING_COMMISSION = 'SELLING_COMMISSION',
  BUYING_COMMISSION = 'BUYING_COMMISSION',
  DISCOUNT = 'DISCOUNT',
  PACKING = 'PACKING',
  PROCEEDS = 'PROCEEDS'
}

export interface InvoiceLine {
  sku: string;
  description: string;
  quantity: number;
  unitPrice: number;
  hsCode?: string;
}

export interface Royalty {
  description: string;
  amount: number;
  conditionOfSale?: boolean;
}

export interface Assist {
  description: string;
  value: number;
  kind?: 'materials' | 'tools' | 'engineering' | 'other';
}

export interface Commissions {
  selling: number;
  buying: number;
}

export interface ComparableSale {
  method: ValuationMethod.IDENTICAL_GOODS | ValuationMethod.SIMILAR_GOODS;
  assessableValue: number;
  reference: string;
  date: string;
}

export interface DeductiveInputs {
  unitResalePrice: number;
  unitsSold: number;
  deductibleCommission: number;
  deductibleTransport: number;
  deductibleDuties: number;
}

export interface ComputedInputs {
  materialsAndFabrication: number;
  profitAndGeneralExpenses: number;
  transportToPort: number;
  loadingCharges: number;
}

export interface Consignment {
  id: string;
  incoterm: Incoterm;
  originCountry: string;
  destinationCountry: string;
  currency: string;
  lines: InvoiceLine[];
  freight: number;
  insurance: number;
  royalties: Royalty[];
  assists: Assist[];
  commissions: Commissions;
  discounts: number;
  packing?: number;
  proceeds?: number;
  relatedParties: boolean;
  priceInfluencedByRelationship?: boolean;
  restrictionsOnUse?: boolean;
  priceSubjectToConditions?: boolean;
  comparables?: ComparableSale[];
  deductive?: DeductiveInputs;
  computed?: ComputedInputs;
}

export interface Adjustment {
  kind: AdjustmentKind;
  amount: number;
  note: string;
}

export interface AuditEntry {
  method: ValuationMethod;
  accepted: boolean;
  reason: string;
}

export interface Valuation {
  consignmentId: string;
  method: ValuationMethod;
  currency: string;
  invoiceTotal: number;
  assessableValue: number;
  adjustments: Adjustment[];
  auditTrail: AuditEntry[];
}

const royaltySchema = z.object({
  description: z.string().min(1),
  amount: z.number().nonnegative(),
  conditionOfSale: z.boolean().optional()
});

const assistSchema = z.object({
  description: z.string().min(1),
  value: z.number().nonnegative(),
  kind: z.enum(['materials', 'tools', 'engineering', 'other']).optional()
});

const lineSchema = z.object({
  sku: z.string().min(1),
  description: z.string().min(1),
  quantity: z.number().positive(),
  unitPrice: z.number().nonnegative(),
  hsCode: z.string().optional()
});

const comparableSchema = z.object({
  method: z.enum([ValuationMethod.IDENTICAL_GOODS, ValuationMethod.SIMILAR_GOODS]),
  assessableValue: z.number().positive(),
  reference: z.string().min(1),
  date: z.string().min(1)
});

const deductiveSchema = z.object({
  unitResalePrice: z.number().positive(),
  unitsSold: z.number().positive(),
  deductibleCommission: z.number().nonnegative(),
  deductibleTransport: z.number().nonnegative(),
  deductibleDuties: z.number().nonnegative()
});

const computedSchema = z.object({
  materialsAndFabrication: z.number().nonnegative(),
  profitAndGeneralExpenses: z.number().nonnegative(),
  transportToPort: z.number().nonnegative(),
  loadingCharges: z.number().nonnegative()
});

export const consignmentSchema = z.object({
  id: z.string().min(1),
  incoterm: z.nativeEnum(Incoterm),
  originCountry: z.string().length(2),
  destinationCountry: z.string().length(2),
  currency: z.string().length(3),
  lines: z.array(lineSchema).min(1),
  freight: z.number().nonnegative(),
  insurance: z.number().nonnegative(),
  royalties: z.array(royaltySchema),
  assists: z.array(assistSchema),
  commissions: z.object({
    selling: z.number().nonnegative(),
    buying: z.number().nonnegative()
  }),
  discounts: z.number().nonnegative(),
  packing: z.number().nonnegative().optional(),
  proceeds: z.number().nonnegative().optional(),
  relatedParties: z.boolean(),
  priceInfluencedByRelationship: z.boolean().optional(),
  restrictionsOnUse: z.boolean().optional(),
  priceSubjectToConditions: z.boolean().optional(),
  comparables: z.array(comparableSchema).optional(),
  deductive: deductiveSchema.optional(),
  computed: computedSchema.optional()
});

export function validateConsignment(input: unknown): Consignment {
  return consignmentSchema.parse(input) as Consignment;
}
