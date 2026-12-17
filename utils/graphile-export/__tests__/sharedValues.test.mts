import * as assert from "node:assert/strict";
import { test } from "node:test";

import { EXPORTABLE, exportValueAsString } from "../dist/index.js";
import { runModule } from "./helpers.mts";

for (const optimizeLoops of [0, 2]) {
  test(`preserves shared values inside an initializer (${optimizeLoops} optimization passes)`, async () => {
    const names = Object.freeze(["id"]);
    const key = { names, name: Object.create(null) };
    const input = { forward: key, reverse: [key, names], other: ["id"] };
    const { code } = await exportValueAsString("config", input, {
      optimizeLoops,
    });
    const { config } = await runModule<{ config: typeof input }>(
      code,
      "config.mjs",
    );
    assert.deepEqual(config, input);
    assert.equal(config.forward, config.reverse[0]);
    assert.equal(config.forward.names, config.reverse[1]);
    assert.ok(Object.isFrozen(config.forward.names));
    assert.notEqual(config.forward.names, config.other);
  });

  test(`preserves a value shared with a factory (${optimizeLoops} optimization passes)`, async () => {
    const names = ["id"];
    const input = {
      names,
      nested: EXPORTABLE((keys) => ({ keys }), [names]),
    };
    const { code } = await exportValueAsString("config", input, {
      optimizeLoops,
    });
    const { config } = await runModule<{ config: typeof input }>(
      code,
      "config.mjs",
    );
    assert.equal(config.names, config.nested.keys);
  });
}
