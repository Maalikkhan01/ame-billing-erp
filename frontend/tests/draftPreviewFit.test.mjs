import test from "node:test";
import assert from "node:assert/strict";
import { getDraftPreviewDimensions } from "../src/utils/draftPreviewFit.js";

test("mobile fit uses unscaled paper height, never repeatedly shrinks the wrapper", () => {
  const expected = { scale: 0.8, height: 448 };
  for (let i = 0; i < 10; i++) {
    assert.deepEqual(getDraftPreviewDimensions(320, 400, 560), expected);
  }
});
test("desktop keeps the original document size; A5 or A6 uses actual paper measurements", () => {
  assert.deepEqual(getDraftPreviewDimensions(700, 560, 794), { scale: 1, height: 794 });
  assert.deepEqual(getDraftPreviewDimensions(280, 560, 794), { scale: 0.5, height: 397 });
});
test("zero or invalid measurements are skipped to prevent clipped preview", () => {
  assert.equal(getDraftPreviewDimensions(0, 400, 560), null);
  assert.equal(getDraftPreviewDimensions(320, 400, 0), null);
  assert.equal(getDraftPreviewDimensions(320, NaN, 560), null);
});
