const assert = require("node:assert/strict");
const { test } = require("node:test");

const { IncrementalResult } = require("../dist/index.js");

test("requires data in the initial payload", () => {
  const result = new IncrementalResult();
  assert.throws(() => result.apply({ hasNext: true }), /initial payload/);
});

test("rejects a null root with continuations", () => {
  const result = new IncrementalResult();
  assert.throws(() => result.apply({ data: null, hasNext: true }), /null root/);
});

test("accepts a final null root", () => {
  const result = new IncrementalResult();
  result.apply({ data: null, hasNext: false });
  result.assertComplete();
  assert.equal(result.data, null);
});

test("rejects a payload after completion", () => {
  const result = new IncrementalResult();
  result.apply({ data: null, hasNext: false });
  assert.throws(() => result.apply({ hasNext: false }), /after completion/);
});

test("requires hasNext on the initial payload", () => {
  const result = new IncrementalResult();
  assert.throws(() => result.apply({ data: {} }), /boolean hasNext/);
});

test("requires hasNext on subsequent payloads", () => {
  const result = new IncrementalResult();
  result.apply({ data: {}, hasNext: true });
  assert.throws(() => result.apply({}), /boolean hasNext/);
});

test("rejects a non-boolean hasNext", () => {
  const result = new IncrementalResult();
  result.apply({ data: {}, hasNext: true });
  assert.throws(() => result.apply({ hasNext: "false" }), /boolean hasNext/);
});

test("requires a final payload", () => {
  const result = new IncrementalResult();
  result.apply({ data: {}, hasNext: true });
  assert.throws(() => result.assertComplete(), /without hasNext: false/);
});

test("an invalid payload permanently invalidates the result", () => {
  const result = new IncrementalResult();
  result.apply({ data: {}, hasNext: true, pending: [{ id: "1", path: [] }] });
  assert.throws(
    () =>
      result.apply({ hasNext: false, completed: [{ id: "1" }, { id: "2" }] }),
    /Unexpected completed ID 2/,
  );
  assert.throws(() => result.apply({ hasNext: false }), /invalid result/);
  assert.throws(() => result.assertComplete(), /invalid result/);
});
