import test from "node:test";
import assert from "node:assert/strict";
import { getMobileColumnPlan } from "../src/utils/mobileTablePlan.js";
import { getInvoicePreviewScale, observeInvoicePreview } from "../src/utils/invoicePreviewFit.js";

test("secondary fields expand, while primary, actions and editable fields remain visible", () => {
  const columns = getMobileColumnPlan(["Product","Unit","Qty","Rate","Amount","Action"], ["Product","Unit","Qty","Rate","Action"]);
  assert.deepEqual(columns.map((col) => col.detail), [false,true,false,false,false,false]);
  assert.deepEqual(columns.map((col) => col.label), ["Product","Unit","Qty","Rate","Amount","Action"]);
});

test("plain tables show every column and unknown detail labels change nothing", () => {
  assert.deepEqual(getMobileColumnPlan(["Name","Mobile","Due"], ["Unknown"]).map((c) => c.detail), [false,false,false]);
  assert.deepEqual(getMobileColumnPlan(["Bill No","Date","Amount","Paid","Due"], ["Date","Paid"]).map((c) => c.detail), [false,true,false,true,false]);
});

test("paper fits actual content width without enlargement", () => {
  assert.equal(getInvoicePreviewScale(280,560), 0.5);
  assert.equal(getInvoicePreviewScale(800,560), 1);
  assert.equal(getInvoicePreviewScale(510,560), 510/560);
  assert.equal(getInvoicePreviewScale(0,560), 1);
  assert.equal(getInvoicePreviewScale(320,0), 1);
});

test("preview fit observes width only, does not shrink repeatedly, and cleans up", () => {
  const listeners = new Map();
  let resize, observed, disconnected = false, printing = false;
  const preview = { clientWidth: 280, style: {} };
  const paper = { offsetWidth: 560, offsetHeight: 800, scrollHeight: 800, style: {} };
  const previousWindow = globalThis.window;
  const previousObserver = globalThis.ResizeObserver;
  try {
    globalThis.window = {
      matchMedia: () => ({ matches: printing }),
      addEventListener: (name, cb) => listeners.set(name, cb),
      removeEventListener: (name) => listeners.delete(name),
    };
    globalThis.ResizeObserver = class {
      constructor(cb) { resize = cb; }
      observe(target) { observed = target; }
      disconnect() { disconnected = true; }
    };
    const cleanup = observeInvoicePreview(preview, paper);
    assert.equal(observed, preview);
    assert.equal(preview.style.height, "400px");
    assert.equal(paper.style.transform, "scale(0.5)");
    // Height-only resizes must not change the previously fitted dimensions.
    paper.offsetHeight = paper.scrollHeight = 400;
    resize();
    assert.equal(preview.style.height, "400px");
    paper.offsetHeight = paper.scrollHeight = 800;
    preview.clientWidth = 420;
    resize();
    assert.equal(preview.style.height, "600px");
    printing = true;
    preview.clientWidth = 560;
    resize();
    assert.equal(preview.style.height, "600px");
    printing = false;
    listeners.get("afterprint")();
    assert.equal(preview.style.height, "800px");
    cleanup();
    assert.equal(disconnected, true);
    assert.equal(listeners.size, 0);
    assert.equal(preview.style.height, "");
    assert.equal(paper.style.transform, "");
  } finally {
    globalThis.window = previousWindow;
    globalThis.ResizeObserver = previousObserver;
  }
});

test("compact hold/category layouts preserve the named primary and permanent actions", () => {
  const hold = getMobileColumnPlan(["S.No", "Customer", "Items", "Total Amount", "Created Date", "Actions"], ["S.No", "Created Date", "Customer", "Actions"], "Customer");
  assert.deepEqual(hold.map(c => c.detail), [true, false, false, false, true, false]);
  assert.deepEqual(hold.map(c => c.primary), [false, true, false, false, false, false]);
  assert.equal(hold[5].action, true);
  const category = getMobileColumnPlan(["#", "Category", "Description", "Sort Order", "Status", "Actions"], ["#", "Description", "Sort Order"], "Category");
  assert.equal(category[1].name, true);
  assert.equal(category[1].primary, true);
  assert.deepEqual(category.map(c => c.detail), [true, false, true, true, false, false]);
});

test("compact billing leaves every editable row field visible and invalid primary falls back", () => {
  const fields = getMobileColumnPlan(["Product", "Unit", "Qty", "Rate", "Amount", "Action"], [], "Unknown");
  assert.equal(fields[0].primary, true);
  assert.equal(fields[0].name, true);
  assert.deepEqual(fields.map(c => c.detail), Array(6).fill(false));
  assert.equal(fields[5].action, true);
});
