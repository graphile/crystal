const assert = require("node:assert/strict");
const { test } = require("node:test");

const { IncrementalResult } = require("../dist/index.js");

test("requires initial data and treats a null root as final", () => {
  const result = new IncrementalResult();
  assert.throws(() => result.apply({ hasNext: true }), /initial payload/);
  assert.throws(() => result.apply({ data: null, hasNext: true }), /null root/);
  result.apply({ data: null, hasNext: false });
  assert.throws(() => result.apply({ hasNext: false }), /after completion/);
  result.assertComplete();
  assert.equal(result.data, null);
});

test("requires a boolean hasNext on every incremental payload", () => {
  const result = new IncrementalResult();
  assert.throws(() => result.apply({ data: {} }), /boolean hasNext/);
  result.apply({ data: {}, hasNext: true });
  assert.throws(() => result.apply({}), /boolean hasNext/);
  assert.throws(() => result.apply({ hasNext: "false" }), /boolean hasNext/);
  assert.throws(() => result.assertComplete(), /without hasNext: false/);
});
