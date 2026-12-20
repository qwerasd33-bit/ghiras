export const VAT_RATE = 0.15;
export const TAKWEEN_FEE_RATE = 0.2;
export const NET_AFTER_FEES_FACTOR = (1 - VAT_RATE) * (1 - TAKWEEN_FEE_RATE); // 0.68
export const SUPERVISOR_ATTENDANCE_DEDUCTION = 250;
export const STUDENT_UNIFORM_POINTS = 10;

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export interface FeeDeductionBreakdown {
  grossFees: number;
  vatDeduction: number;
  afterVat: number;
  takweenDeduction: number;
  netFees: number;
}

/**
 * Deducts 15% VAT from gross student fees, then deducts 20% Takween fee
 * from the remaining amount after VAT.
 */
export function calculateFeeDeductions(grossFees: number): FeeDeductionBreakdown {
  const safeGross = Math.max(0, grossFees);
  const vatDeduction = roundMoney(safeGross * VAT_RATE);
  const afterVat = roundMoney(safeGross - vatDeduction);
  const takweenDeduction = roundMoney(afterVat * TAKWEEN_FEE_RATE);
  const netFees = roundMoney(afterVat - takweenDeduction);

  return {
    grossFees: roundMoney(safeGross),
    vatDeduction,
    afterVat,
    takweenDeduction,
    netFees,
  };
}

export interface TripStudentFeeOption {
  studentCount: number;
  feePerStudent: number;
  grossCollected: number;
  vatDeduction: number;
  afterVat: number;
  takweenDeduction: number;
  netAvailable: number;
  surplus: number;
}

/**
 * Computes the per-student fee needed to fully cover an overnight trip's cost
 * after deducting 15% VAT and then 20% Takween fee from the remainder.
 */
export function calculateTripFeeForCount(
  totalTripCost: number,
  studentCount: number
): TripStudentFeeOption {
  const safeCost = Math.max(0, totalTripCost);
  const safeCount = Math.max(1, Math.floor(studentCount));
  const feePerStudent =
    safeCost > 0 ? Math.ceil(safeCost / (NET_AFTER_FEES_FACTOR * safeCount)) : 0;
  const grossCollected = feePerStudent * safeCount;
  const breakdown = calculateFeeDeductions(grossCollected);

  return {
    studentCount: safeCount,
    feePerStudent,
    grossCollected: breakdown.grossFees,
    vatDeduction: breakdown.vatDeduction,
    afterVat: breakdown.afterVat,
    takweenDeduction: breakdown.takweenDeduction,
    netAvailable: breakdown.netFees,
    surplus: roundMoney(breakdown.netFees - safeCost),
  };
}

/**
 * Generates clean descending student count options from maxCount down to 15.
 */
export function buildTripStudentCountOptions(maxCount: number, minCount = 15): number[] {
  const safeMax = Math.max(minCount, Math.floor(maxCount));
  const counts: number[] = [];
  for (let n = safeMax; n >= minCount; n -= 1) {
    counts.push(n);
  }
  return counts;
}
