import { strict as assert } from "node:assert";

import { it } from "mocha";

import { mapsMatch } from "../dist/index.js";

it("distinguishes a missing key from an undefined value", () => {
  const a = new Map([["a", undefined]]);
  const b = new Map([["b", undefined]]);
  assert.equal(mapsMatch(a, new Map(a)), true);
  assert.equal(mapsMatch(a, b), false);
  assert.equal(
    mapsMatch(a, b, () => true),
    false,
  );
});

it("compares defined values by key regardless of insertion order", () => {
  const a = new Map([
    ["a", 1],
    ["b", 2],
  ]);
  const b = new Map([
    ["b", 2],
    ["a", 1],
  ]);
  assert.equal(mapsMatch(a, b, undefined, true), true);
  b.set("a", 3);
  assert.equal(mapsMatch(a, b, undefined, true), false);
});
