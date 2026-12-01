import assert from "node:assert/strict";

import { it } from "mocha";

import { Middleware } from "../dist/index.js";

it("only wraps null when delivering failures to the callback", async () => {
  for (const reason of [0, false, "", null, undefined, Promise.resolve()]) {
    let calls = 0;
    const listener = new Middleware<{
      activity(_arg: undefined): void | Promise<void>;
    }>();
    listener.register("activity", (next) =>
      next.callback((error) => {
        calls++;
        if (reason === null) {
          assert.ok(error instanceof Error);
          assert.strictEqual(error.cause, null);
        } else {
          assert.strictEqual(error, reason);
        }
      }),
    );
    await listener.run("activity", undefined, () => {
      throw reason;
    });
    await listener.run("activity", undefined, () => Promise.reject(reason));
    assert.equal(calls, 2);
  }
});

it("delivers a successful null result to the callback", async () => {
  const middleware = new Middleware<{
    activity(_arg: undefined): null | Promise<null>;
  }>();
  let calls = 0;
  middleware.register("activity", (next) =>
    next.callback((error, result) => {
      calls++;
      assert.strictEqual(error, null);
      assert.strictEqual(result, null);
      return result;
    }),
  );
  assert.strictEqual(
    middleware.run("activity", undefined, () => null),
    null,
  );
  assert.strictEqual(
    await middleware.run("activity", undefined, () => Promise.resolve(null)),
    null,
  );
  assert.equal(calls, 2);
});

it("propagates null failures through plain next()", async () => {
  const middleware = new Middleware<{
    activity(_arg: undefined): Promise<void>;
  }>();
  middleware.register("activity", (next) => next());
  assert.throws(
    () =>
      middleware.run("activity", undefined, () => {
        throw null;
      }),
    (reason) => reason === null,
  );
  await assert.rejects(
    middleware.run("activity", undefined, () => Promise.reject(null)),
    (reason) => reason === null,
  );
});
