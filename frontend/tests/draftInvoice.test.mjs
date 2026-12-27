import test from "node:test";
import assert from "node:assert/strict";
import { createDraftInvoice, buildDraftPages, DRAFT_A5_ITEMS_PER_PAGE } from "../src/utils/draftInvoice.js";
import { getInvoicePrintRecommendation } from "../src/utils/invoicePrintSize.js";

const item = (name, unitType = "PIECE") => ({ productName: name, unitType, qty: 1.125, rate: 10, amount: 11.25 });
const fixture = {
  _id: "507f1f77bcf86cd799439011", customerName: "Test Customer",
  createdAt: "2026-12-27T00:00:00Z", updatedAt: "2026-12-27T01:00:00Z",
  items: [item("B", "BOX"), item("Z"), item("A")],
  subtotal: 33.75, roundOff: 0.25, grandTotal: 34,
};

test("draft uses saved reference, customer and monetary values; no actual invoice fields", () => {
  const draft = createDraftInvoice(fixture);
  assert.equal(draft.reference, fixture._id);
  assert.equal(draft.customerName, fixture.customerName);
  assert.equal(draft.updatedAt, fixture.updatedAt);
  assert.equal(draft.subtotal, 33.75);
  assert.equal(draft.roundOff, 0.25);
  assert.equal(draft.grandTotal, 34);
  assert.equal(draft.billNumber, undefined);
  assert.equal(draft.previousDue, undefined);
});

test("existing item sorting preserves full data without mutating resumed hold items", () => {
  const before = structuredClone(fixture);
  const draft = createDraftInvoice(fixture);
  assert.deepEqual(draft.items.map((row) => row.productName), ["A", "Z", "B"]);
  assert.deepEqual(fixture, before);
  assert.equal(draft.items[0].qty, 1.125);
});

test("rejects missing items or invalid saved totals, avoids printing fake values", () => {
  for (const bad of [
    null, { ...fixture, items: [] }, { ...fixture, grandTotal: undefined },
    { ...fixture, items: [{ ...fixture.items[0], qty: NaN }] },
  ]) assert.throws(() => createDraftInvoice(bad));
});

test("A6 accepts up to ten items and A5 is recommended for eleven", () => {
  const ten = Array.from({ length: 10 }, (_, i) => item(String(i)));
  const eleven = [...ten, item("11")];
  assert.equal(getInvoicePrintRecommendation({ items: ten }).recommendedSize, "A6");
  assert.equal(getInvoicePrintRecommendation({ items: eleven }).recommendedSize, "A5");
  assert.equal(buildDraftPages(ten, "A6")[0].items.length, 10);
  assert.throws(() => buildDraftPages(eleven, "A6"));
});

test("A5 pagination retains all items, maintains serial numbers, no duplication", () => {
  const items = Array.from({ length: 55 }, (_, i) => item(String(i)));
  const pages = buildDraftPages(items, "A5");
  assert.deepEqual(pages.map((page) => page.start), [0, DRAFT_A5_ITEMS_PER_PAGE, DRAFT_A5_ITEMS_PER_PAGE * 2]);
  assert.deepEqual(pages.flatMap((page) => page.items), items);
});
