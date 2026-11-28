import type { Pool } from "pg";

import { makePgAdaptorWithPgClient } from "../dist/adaptors/pg.js";
import {
  makeWithSharedPgClient,
  type PgClient,
  type SharedPgClient,
  type SharedPgClientAdaptor,
  type WithPgClient,
  type WithPgClientOptions,
} from "../dist/index.js";

test.each([1, undefined])(
  "idle reservations expire only under pressure from another wrapper on the same pool (reported size %s)",
  async (poolSize) => {
    jest.useFakeTimers();
    try {
      const sharedClientOptions = {
        pool: {},
        poolSize,
        idleReservationMs: 50,
      };
      const query = jest.fn(async () => ({ rows: [], rowCount: 0 }));
      const released = Promise.withResolvers<void>();
      const checkout = jest.fn(async (_settings, callback) => {
        try {
          return await callback({ query });
        } finally {
          released.resolve();
        }
      });
      const otherCheckout = jest.fn(async (_settings, callback) => {
        await released.promise;
        return callback({ query });
      });
      const borrowed = Promise.withResolvers<SharedPgClient>();
      const first = makeWithSharedPgClient({
        pgSettings: null,
        withPgClient: checkout,
        sharedClientOptions,
      });
      const result = first(async (client) => {
        borrowed.resolve(client);
        await new Promise<void>(() => {});
      });
      const client = await borrowed.promise;
      await jest.advanceTimersByTimeAsync(1000);
      await client.query({ text: "select 1" });
      const rejected = expect(result).rejects.toThrow("reservation reclaimed");
      const second = makeWithSharedPgClient({
        pgSettings: null,
        withPgClient: otherCheckout,
        sharedClientOptions,
      });
      const next = second(async () => 2);
      expect(otherCheckout).not.toHaveBeenCalled();
      await jest.advanceTimersByTimeAsync(100);
      await rejected;
      expect(await next).toBe(2);
      await expect(client.query({ text: "select 2" })).rejects.toThrow(
        "released",
      );
      expect(otherCheckout).toHaveBeenCalledTimes(1);
    } finally {
      jest.useRealTimers();
    }
  },
);

test("late physical checkout is released after the acquisition deadline", async () => {
  jest.useFakeTimers();
  try {
    const gate = Promise.withResolvers<void>();
    const released = Promise.withResolvers<void>();
    const checkout = jest.fn(
      async (_settings, callback, _options?: WithPgClientOptions) => {
        await gate.promise;
        try {
          return await callback({});
        } finally {
          released.resolve();
        }
      },
    );
    const sharedClientOptions = { poolSize: 1, acquisitionTimeoutMs: 50 };
    const callback = jest.fn();
    const shared = makeWithSharedPgClient({
      pgSettings: null,
      withPgClient: checkout,
      sharedClientOptions,
    });
    const request = () =>
      expect(shared(callback)).rejects.toThrow("acquisition timed out");
    const first = request();
    await jest.advanceTimersByTimeAsync(25);
    const second = request();
    await jest.advanceTimersByTimeAsync(25);
    await first;
    // The second borrower still needs the pending checkout until its own deadline.
    const signal = checkout.mock.calls[0][2]?.signal;
    expect(signal?.aborted).toBe(false);
    await jest.advanceTimersByTimeAsync(25);
    await second;
    expect(signal?.aborted).toBe(true);
    gate.resolve();
    await released.promise;
    expect(callback).not.toHaveBeenCalled();
  } finally {
    jest.useRealTimers();
  }
});

test("a pending query protects its checkout from reclamation", async () => {
  jest.useFakeTimers();
  try {
    const finishQuery = Promise.withResolvers<void>();
    const started = Promise.withResolvers<void>();
    const withPgClient = jest.fn(async (_settings, callback) =>
      callback({
        async query() {
          started.resolve();
          await finishQuery.promise;
          return { rows: [], rowCount: 0 };
        },
      }),
    );
    const context = {
      pgSettings: null,
      withPgClient,
      sharedClientOptions: { poolSize: 1, idleReservationMs: 10 },
    };
    const options = { signature: "select 1" };
    const read = jest.fn((client: SharedPgClient) =>
      client.query({ text: "select 1" }),
    );
    const first = makeWithSharedPgClient(context)(read, options);
    await started.promise;
    // The new context needs its own checkout even with identical settings and SQL.
    const second = makeWithSharedPgClient({ ...context })(read, options);
    await jest.advanceTimersByTimeAsync(1000);
    expect(read).toHaveBeenCalledTimes(1);
    expect(withPgClient).toHaveBeenCalledTimes(1);
    finishQuery.resolve();
    await first;
    await second;
    expect(withPgClient).toHaveBeenCalledTimes(2);
  } finally {
    jest.useRealTimers();
  }
});

test("a checkout pulls matching reads past an older unrelated waiter", async () => {
  jest.useFakeTimers();
  const release = Promise.withResolvers<void>();
  const issued: string[] = [];
  const withPgClient = jest.fn(async (_settings, callback) =>
    callback({
      async query({ text }: { text: string }) {
        issued.push(text);
        await release.promise;
        return { rows: [], rowCount: 0 };
      },
    }),
  );
  const shared = makeWithSharedPgClient({
    withPgClient,
    pgSettings: null,
    sharedClientOptions: { poolSize: 1 },
  });
  const affinity = Symbol();
  const run = (signature: string, hint?: symbol) =>
    shared((client) => client.query({ text: signature }), {
      affinity: hint,
      signature,
    });
  const running = run("first", affinity);
  await jest.advanceTimersByTimeAsync(0);
  const unrelated = run("unrelated");
  const matching = run("related");
  // This read links the queued SQL signature to the active checkout.
  const bridge = run("related", affinity);
  try {
    await jest.advanceTimersByTimeAsync(0);
    expect(issued).toEqual(["first", "related", "related"]);
    release.resolve();
    await Promise.all([running, unrelated, matching, bridge]);
    expect(issued).toEqual(["first", "related", "related", "unrelated"]);
  } finally {
    release.resolve();
    await Promise.allSettled([running, unrelated, matching, bridge]);
    jest.useRealTimers();
  }
});

test.each([
  "pool limit",
  "context limit",
  "pool full",
  "driver waiting",
  "checkout failed",
])("an idle second client takes pending work (%s)", async (scenario) => {
  const queries: Array<[number, string]> = [];
  const busy = [Promise.withResolvers<void>(), Promise.withResolvers<void>()];
  const running = [
    Promise.withResolvers<void>(),
    Promise.withResolvers<void>(),
  ];
  const thirdConnection = Promise.withResolvers<void>();
  const signals: AbortSignal[] = [];
  const setup: number[] = [];
  const withPgClient = jest.fn(async (_settings, callback, options) => {
    const { signal } = options;
    const id = signals.push(signal);
    if (id === 3) {
      if (scenario === "checkout failed") {
        throw new Error("connection unavailable");
      }
      await thirdConnection.promise;
    }
    signal.throwIfAborted();
    setup.push(id);
    return callback({
      async query({ text }: { text: string }) {
        queries.push([id, text]);
        if (text !== "C") {
          running[id - 1].resolve();
          await busy[id - 1].promise;
        }
        return { rows: [id], rowCount: 1 };
      },
    });
  });
  let poolAvailable = true;
  const shared = makeWithSharedPgClient({
    withPgClient,
    pgSettings: { role: "reader" },
    sharedClientOptions: {
      poolSize: scenario === "pool limit" ? 3 : 5,
      canAcquireImmediately: () => poolAvailable,
    },
  });
  const run = (text: string) =>
    shared((client) => client.query({ text }), {
      signature: text,
      maxClientQueues: scenario === "context limit" ? 2 : 3,
    });
  const a = run("A");
  await running[0].promise;
  const b = run("B");
  await running[1].promise;
  poolAvailable = scenario !== "pool full";
  const c = run("C");
  try {
    await new Promise<void>((resolve) => setImmediate(resolve));
    const enteredDriver =
      scenario === "driver waiting" || scenario === "checkout failed";
    expect(withPgClient).toHaveBeenCalledTimes(enteredDriver ? 3 : 2);
    busy[1].resolve();
    expect((await c).rows).toEqual([2]);
    if (scenario === "driver waiting") {
      expect(signals[2].aborted).toBe(true);
    }
    poolAvailable = true;
    thirdConnection.resolve();
    await new Promise<void>((resolve) => setImmediate(resolve));
    expect(withPgClient).toHaveBeenCalledTimes(enteredDriver ? 3 : 2);
    expect(setup).toEqual([1, 2]);
    expect(queries).toEqual([
      [1, "A"],
      [2, "B"],
      [2, "C"],
    ]);
  } finally {
    for (const query of busy) {
      query.resolve();
    }
    thirdConnection.resolve();
    await Promise.allSettled([a, b, c]);
  }
});

test("a cancelled pg pool acquisition releases the connection before applying settings", async () => {
  const raw = { query: jest.fn(), release: jest.fn() };
  const connection = Promise.withResolvers<typeof raw>();
  const pool = { connect: jest.fn(() => connection.promise) };
  const withPgClient = makePgAdaptorWithPgClient(pool as unknown as Pool);
  const callback = jest.fn();
  const controller = new AbortController();
  const result = withPgClient({ role: "reader" }, callback, {
    signal: controller.signal,
  });
  expect(pool.connect).toHaveBeenCalledTimes(1);
  controller.abort();
  connection.resolve(raw);
  await expect(result).rejects.toThrow();
  expect(raw.release).toHaveBeenCalledTimes(1);
  expect(raw.query).not.toHaveBeenCalled();
  expect(callback).not.toHaveBeenCalled();
});

test("an adaptor can build helpers on each borrower's tracked client", async () => {
  const query: jest.MockedFunction<PgClient["query"]> = jest.fn();
  query.mockResolvedValue({ rows: [[42]], rowCount: 1 });
  const source = { query, withTransaction: jest.fn(), driverName: "example" };
  const withPgClient: WithPgClient<typeof source> = async (
    _settings,
    callback,
  ) => callback(source);
  const context = { withPgClient, pgSettings: null };
  await makeWithSharedPgClient(context)((client) => {
    expect(Object.keys(client)).toEqual(["query"]);
  });
  const adaptor = {
    extendSharedClient(client, adaptorClient) {
      return {
        driverName: () => adaptorClient.driverName,
        async readNumber() {
          const { rows } = await client.query<[number]>({ text: "select 42" });
          return rows[0][0];
        },
      };
    },
  } satisfies SharedPgClientAdaptor<typeof source>;
  const extendedContext = { ...context, adaptor };
  const shared = makeWithSharedPgClient(extendedContext);
  expect(makeWithSharedPgClient(extendedContext)).toBe(shared);
  const readAfterRelease = await shared(async (client) => {
    expect(client.driverName()).toBe("example");
    expect(await client.readNumber()).toBe(42);
    expect(client).not.toHaveProperty("withTransaction");
    return client.readNumber;
  });
  await expect(readAfterRelease()).rejects.toThrow("released");
  expect(query).toHaveBeenCalledTimes(1);
});
