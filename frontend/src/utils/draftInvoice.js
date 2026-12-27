import { sortBillingItems } from "./billingSort.js";
import { A6_MAX_ITEMS, INVOICE_PRINT_SIZES } from "./invoicePrintSize.js";

// Use the saved server values as-is; never calculate or create a sale here.
export function createDraftInvoice(holdBill) {
  if (!holdBill?._id || !holdBill.customerName || !Array.isArray(holdBill.items) ||
      holdBill.items.length === 0 ||
      ![holdBill.subtotal, holdBill.roundOff, holdBill.grandTotal].every(Number.isFinite) ||
      holdBill.items.some((item) => !item?.productName || !item.unitType ||
        ![item.qty, item.rate, item.amount].every(Number.isFinite))) {
    throw new Error("This hold bill has missing or invalid details. Resume and save it again before printing.");
  }
  return {
    reference: String(holdBill._id),
    customerName: holdBill.customerName,
    updatedAt: holdBill.updatedAt || holdBill.createdAt,
    items: sortBillingItems(holdBill.items),
    subtotal: holdBill.subtotal,
    roundOff: holdBill.roundOff,
    grandTotal: holdBill.grandTotal,
  };
}

// Leave extra space for the draft heading and saved totals on A5.
export const DRAFT_A5_ITEMS_PER_PAGE = 24;

export function buildDraftPages(items, size) {
  const perPage = size === INVOICE_PRINT_SIZES.A6 ? A6_MAX_ITEMS : DRAFT_A5_ITEMS_PER_PAGE;
  if (size === INVOICE_PRINT_SIZES.A6 && items.length > A6_MAX_ITEMS) {
    throw new Error("Select A5 for more than 10 items.");
  }
  const pages = [];
  for (let start = 0; start < items.length; start += perPage) {
    pages.push({ start, items: items.slice(start, start + perPage) });
  }
  return pages;
}
