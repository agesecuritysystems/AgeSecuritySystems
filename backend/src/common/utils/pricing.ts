import { Prisma } from "../../../generated/prisma/client";
import AppError from "./api-error.js";

export interface PricedLineInput {
  quantity: number;
  unitPrice: Prisma.Decimal;
  gstRate: Prisma.Decimal;
}

export interface CalculatedTotals {
  subtotal: Prisma.Decimal;
  discountAmount: Prisma.Decimal;
  taxAmount: Prisma.Decimal;
  totalAmount: Prisma.Decimal;
  lineTotals: Prisma.Decimal[];
}

const HUNDRED = new Prisma.Decimal(100);
const ZERO = new Prisma.Decimal(0);

export const calculateDocumentTotals = (
  items: PricedLineInput[],
  rawDiscount?: string | number | Prisma.Decimal,
): CalculatedTotals => {
  if (items.length === 0) {
    throw new AppError(400, "At least one line item is required");
  }

  const lineTotals: Prisma.Decimal[] = [];
  let subtotal = ZERO;

  for (const item of items) {
    const lineTotal = item.unitPrice
      .mul(item.quantity)
      .toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);
    lineTotals.push(lineTotal);
    subtotal = subtotal.plus(lineTotal);
  }

  subtotal = subtotal.toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);

  const discountAmount = (
    rawDiscount !== undefined ? new Prisma.Decimal(rawDiscount) : ZERO
  ).toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);

  if (discountAmount.lt(ZERO)) {
    throw new AppError(400, "Discount amount cannot be negative");
  }

  if (discountAmount.gt(subtotal)) {
    throw new AppError(
      400,
      "Discount amount cannot exceed the subtotal",
    );
  }

  let rawTaxTotal = ZERO;

  if (subtotal.gt(ZERO)) {
    // Distribute order/invoice-level discount proportionally across line items before applying GST
    const taxableRatio = subtotal.minus(discountAmount).div(subtotal);

    items.forEach((item, index) => {
      const lineTotal = lineTotals[index] ?? ZERO;
      const taxableLineAmount = lineTotal.mul(taxableRatio);
      const lineTax = taxableLineAmount.mul(item.gstRate).div(HUNDRED);
      rawTaxTotal = rawTaxTotal.plus(lineTax);
    });
  }

  const taxAmount = rawTaxTotal.toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);
  const totalAmount = subtotal
    .minus(discountAmount)
    .plus(taxAmount)
    .toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);

  return {
    subtotal,
    discountAmount,
    taxAmount,
    totalAmount,
    lineTotals,
  };
};
