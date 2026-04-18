import { Incoterm } from '../types.js';

export interface IncotermInclusion {
  freightIncluded: boolean;
  insuranceIncluded: boolean;
}

const INCLUSION_MATRIX: Record<Incoterm, IncotermInclusion> = {
  [Incoterm.EXW]: { freightIncluded: false, insuranceIncluded: false },
  [Incoterm.FCA]: { freightIncluded: false, insuranceIncluded: false },
  [Incoterm.FAS]: { freightIncluded: false, insuranceIncluded: false },
  [Incoterm.FOB]: { freightIncluded: false, insuranceIncluded: false },
  [Incoterm.CFR]: { freightIncluded: true, insuranceIncluded: false },
  [Incoterm.CPT]: { freightIncluded: true, insuranceIncluded: false },
  [Incoterm.CIF]: { freightIncluded: true, insuranceIncluded: true },
  [Incoterm.CIP]: { freightIncluded: true, insuranceIncluded: true },
  [Incoterm.DAP]: { freightIncluded: true, insuranceIncluded: true },
  [Incoterm.DPU]: { freightIncluded: true, insuranceIncluded: true },
  [Incoterm.DDP]: { freightIncluded: true, insuranceIncluded: true }
};

export function inclusionFor(incoterm: Incoterm): IncotermInclusion {
  return INCLUSION_MATRIX[incoterm];
}

export function needsFreightAddition(incoterm: Incoterm): boolean {
  return !INCLUSION_MATRIX[incoterm].freightIncluded;
}

export function needsInsuranceAddition(incoterm: Incoterm): boolean {
  return !INCLUSION_MATRIX[incoterm].insuranceIncluded;
}
