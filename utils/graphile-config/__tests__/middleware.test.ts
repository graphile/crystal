import assert from "node:assert/strict";

import { it } from "mocha";

import { Middleware } from "../dist/index.js";

it("passes synchronous throws and promise rejections to the error callback", async () => {
  for (const reason of [0, null, undefined]) {
    let calls = 0;
    const listener = new Middleware<{
      activity(_arg: undefined): void | Promise<void>;
    }>();
    listener.register("activity", (next) =>
      next.callback((error) => {
        calls++;
        assert.ok(error instanceof Error);
        assert.equal(error.cause, reason);
      }),
    );
    await listener.run("activity", undefined, () => {
      throw reason;
    });
    await listener.run("activity", undefined, () => Promise.reject(reason));
    assert.equal(calls, 2);
  }
});
