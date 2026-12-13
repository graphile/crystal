import { strict as assert } from "node:assert";

import { it } from "mocha";

import {
  CollectionExecution,
  CollectionScope,
} from "../dist/engine/CollectionExecution.js";
import { CollectionReader } from "../dist/engine/CollectionReader.js";
import { flagError } from "../dist/index.js";
import type {
  CollectionPage,
  CollectionPageDemand,
  MaterializableCollectionSpec,
} from "../dist/materializableCollection.js";
import { SinglePageCollection } from "../dist/materializableCollection.js";

it("shares a lazy terminal read across keyed data and rows", async () => {
  const pending = Promise.withResolvers<readonly (number[] | null)[]>();
  let reads = 0;
  const source = new SinglePageCollection<
    number[] | null,
    number,
    { length: number | null },
    string
  >(
    3,
    "info",
    () => {
      reads++;
      return pending.promise;
    },
    { items: (entry) => entry, data: (entry) => entry?.length ?? null },
  );
  assert.equal(source.meta, "info");
  assert.equal(reads, 0);
  const length = source.getData("length");
  const rows = source.getFirstPage();
  assert.equal(reads, 1);
  const entries = [[3], [], null];
  pending.resolve(entries);
  assert.deepEqual(await length, [1, 0, null]);
  const page = await rows;
  assert.equal(page.next, false);
  assert.deepEqual(page.results, entries);
  assert.equal(page.results[0], entries[0]);
  assert.deepEqual(source.getData("length"), [1, 0, null]);
  assert.equal(reads, 1);
});

it("reads presence, uneven pages and buffered terminal results batch-wide", () => {
  const alice = Array.from({ length: 750 }, (_, i) => i);
  const bob = alice.map((id) => id + 1000);
  const remaining = [
    [[], [], null],
    [alice, bob, [99]],
    [null, [], null],
    [null, [2000], null],
    [[99], [2001], null],
  ];
  function next(
    this: void,
    options: CollectionPageDemand,
  ): CollectionPage<number> {
    assert.equal(this, undefined);
    assert.deepEqual(options, { targetItemCount: null });
    const results = remaining.shift()!;
    return { results, next: remaining.length === 0 ? false : next };
  }
  let closed = 0;
  const reader = new CollectionReader<number>(
    {
      getFirstPage(options) {
        assert.deepEqual(options, {
          requiredPrefixLength: 0,
          targetItemCount: null,
        });
        return { results: remaining.shift()!, next };
      },
    },
    3,
    () => {
      closed++;
    },
  );
  assert.deepEqual(reader.take(0), [[], [], null]);
  assert.deepEqual(reader.nextBatch(), [alice, bob.slice(0, 250), []]);
  assert.deepEqual(reader.nextBatch(), [[], bob.slice(250), []]);
  assert.deepEqual(reader.nextBatch(), [[], [], []]);
  assert.equal(reader.hasMore(0), false);
  assert.equal(reader.hasMore(1), true);
  assert.deepEqual(reader.nextBatch(), [[], [2000], []]);
  assert.deepEqual(reader.nextBatch(), [[], [2001], []]);
  assert.equal(closed, 1);
});

it("requires tail progress and preserves closed parents if a later read fails", async () => {
  const error = new Error("read failed");
  let reads = 0;
  const reader = new CollectionReader(
    {
      getFirstPage({ targetItemCount }) {
        assert.equal(targetItemCount, Infinity);
        reads++;
        return {
          results: [[1], []],
          next(options) {
            assert.deepEqual(options, { targetItemCount: Infinity });
            reads++;
            return {
              results: [null, [2, 3]],
              next() {
                reads++;
                return Promise.reject(error);
              },
            };
          },
        };
      },
    },
    2,
  );
  assert.deepEqual(await reader.take(Infinity), [[1], flagError(error)]);
  assert.equal(reads, 3);
  const invalid = new CollectionReader(
    {
      getFirstPage: () => ({
        results: [null, []],
        next: () => ({ results: [null, []], next: () => assert.fail() }),
      }),
    },
    2,
  );
  assert.deepEqual(await invalid.nextBatch(), [null, []]);
  const result = await invalid.nextBatch();
  assert.match(
    (result[1] as ReturnType<typeof flagError>).value.message,
    /no progress/,
  );
});

it("keeps the delivery count independent of the required prefix and closes short lists", () => {
  let reads = 0;
  const reader = new CollectionReader<number>(
    {
      getFirstPage({ requiredPrefixLength, targetItemCount }) {
        reads++;
        assert.equal(targetItemCount, null);
        assert.equal(requiredPrefixLength, 1);
        return {
          results: [[], [10, 11]],
          next(options) {
            assert.deepEqual(options, { targetItemCount: null });
            return { results: [[999], [12]], next: false };
          },
        };
      },
    },
    2,
    undefined,
    undefined,
    1,
  );
  assert.deepEqual(reader.take(0), [[], []]);
  assert.equal(reader.hasMore(0), false);
  assert.deepEqual(reader.nextBatch(), [[], [10, 11]]);
  assert.equal(reads, 1);
  assert.deepEqual(reader.nextBatch(), [[], [12]]);
  assert.equal(reader.hasMore(1), false);
});

it("delivers the required prefix for each parent even when the total exceeds the stream batch target", () => {
  const rows = Array.from({ length: 601 }, (_, i) => i);
  const reader = new CollectionReader<number>(
    {
      getFirstPage({ requiredPrefixLength }) {
        assert.equal(requiredPrefixLength, 600);
        return { next: false, results: [rows, rows, null] };
      },
    },
    3,
  );
  assert.deepEqual(reader.take(600), [
    rows.slice(0, 600),
    rows.slice(0, 600),
    null,
  ]);
  assert.deepEqual(reader.nextBatch(), [[600], [600], []]);
});

it("reuses each terminal array when the collection is materialized in a single read", () => {
  const lists = [Object.freeze([]), Object.freeze([1, 2])];
  const reader = new CollectionReader<number>(
    {
      getFirstPage(options) {
        assert.deepEqual(options, {
          requiredPrefixLength: 0,
          targetItemCount: Infinity,
        });
        return { results: lists, next: false };
      },
    },
    2,
  );
  const result = reader.fullRows();
  assert.ok(Array.isArray(result));
  assert.equal(result[0], lists[0]);
  assert.equal(result[1], lists[1]);
});

it("shares an in-flight first page and a rejecting continuation across delivery groups", async () => {
  const scope = new CollectionScope();
  const initial = Promise.withResolvers<CollectionPage<number>>();
  const tail = Promise.withResolvers<CollectionPage<number>>();
  const failure = new Error("page failed");
  let calls = 0;
  const execution = new CollectionExecution(
    {
      getFirstPage(options) {
        calls++;
        assert.equal(options.requiredPrefixLength, 2);
        return initial.promise;
      },
    },
    1,
    new AbortController().signal,
    { mode: "streamWithReplay", dataKeys: new Map(), maxPrefixLength: 2 },
    [1, 2],
    scope,
    2,
  );
  const a = execution.openReader(scope);
  const b = execution.openReader(scope);
  const prefixA = a.take(1);
  const prefixB = b.take(2);
  assert.equal(calls, 1);
  initial.resolve({
    results: [[1, 2]],
    next(this: void, options) {
      assert.equal(this, undefined);
      assert.deepEqual(options, { targetItemCount: null });
      calls++;
      return tail.promise;
    },
  });
  assert.deepEqual(await prefixA, [[1]]);
  assert.deepEqual(await prefixB, [[1, 2]]);
  assert.deepEqual(a.nextBatch(), [[2]]);
  const tailA = a.nextBatch();
  const tailB = b.nextBatch();
  assert.equal(calls, 2);
  tail.reject(failure);
  assert.deepEqual(await tailA, [flagError(failure)]);
  assert.deepEqual(await tailB, [flagError(failure)]);
  scope.finish();
});

it("starts the required prefix for keyed data and gives it to the rows selection", async () => {
  const prefix = Promise.withResolvers<CollectionPage<number>>();
  let reads = 0;
  let dataReads = 0;
  const scope = new CollectionScope();
  const execution = new CollectionExecution(
    {
      getFirstPage({ requiredPrefixLength }) {
        assert.equal(++reads, 1);
        assert.equal(requiredPrefixLength, 1);
        return prefix.promise;
      },
      getData() {
        dataReads++;
        return [3, null];
      },
    },
    2,
    new AbortController().signal,
    {
      mode: "streamOnly",
      dataKeys: new Map([["first", "afterFirstPage"]]),
      maxPrefixLength: 1,
    },
    [1, 2],
    scope,
  );
  const data = execution.readData("first");
  const reader = execution.openReader(scope);
  const initial = reader.take(0);
  assert.equal(dataReads, 0);
  prefix.resolve({
    results: [[3], []],
    next: () => ({ results: [[4], []], next: false }),
  });
  assert.deepEqual(await data, [3, null]);
  assert.deepEqual(await initial, [[], []]);
  assert.deepEqual(reader.nextBatch(), [[3], []]);
  assert.deepEqual(reader.nextBatch(), [[4], []]);
  assert.equal(dataReads, 1);
  scope.finish();
});

it("finishes the source for a deferred key after its item consumer stops", async () => {
  for (const outcome of ["complete", "reject", "abort"] as const) {
    const controller = new AbortController();
    const scope = new CollectionScope();
    const events: string[] = [];
    const tail = Promise.withResolvers<CollectionPage<number>>();
    const execution = new CollectionExecution(
      {
        getFirstPage: () => ({
          results: [[1]],
          next({ targetItemCount }) {
            assert.equal(targetItemCount, null);
            events.push("tail");
            return tail.promise;
          },
        }),
        getData() {
          events.push("data");
          return [123];
        },
        onDestroy() {
          events.push("destroy");
        },
      },
      1,
      controller.signal,
      {
        mode: "streamOnly",
        dataKeys: new Map([["last", "afterComplete"]]),
        maxPrefixLength: 1,
      },
      [1],
      scope,
    );
    const reader = execution.openReader(scope);
    assert.deepEqual(reader.take(1), [[1]]);
    reader.claim!();
    const data = execution.readData("last");
    assert.deepEqual(events, []);
    reader.close();
    await Promise.resolve();
    assert.deepEqual(events, ["tail"]);
    if (outcome === "abort") controller.abort();
    if (outcome === "complete") tail.resolve({ results: [[2]], next: false });
    else tail.reject(new Error("page unavailable"));
    const result = await data;
    if (outcome !== "abort") assert.deepEqual(result, [123]);
    scope.finish();
    assert.deepEqual(
      events,
      outcome === "abort" ? ["tail", "destroy"] : ["tail", "data", "destroy"],
    );
  }
});

it("opens a skipped stream only when a surviving keyed read requires completion", async () => {
  for (const read of [false, true]) {
    const scope = new CollectionScope();
    const events: string[] = [];
    const execution = new CollectionExecution(
      {
        getFirstPage() {
          events.push("page");
          return { results: [[2]], next: false };
        },
        getData() {
          events.push("data");
          return [2];
        },
        onDestroy() {
          events.push("destroy");
        },
      },
      1,
      new AbortController().signal,
      {
        mode: "streamOnly",
        maxPrefixLength: 0,
        dataKeys: new Map([["end", "afterComplete"]]),
      },
      [1, 2],
      scope,
    );
    // Only the deferred selection survives the initial projection.
    execution.retain();
    scope.finish();
    if (read) assert.deepEqual(await execution.readData("end"), [2]);
    execution.release();
    assert.deepEqual(events, read ? ["page", "data", "destroy"] : ["destroy"]);
  }
});

it("finishes the sibling's lists on the same reader after stream projection stops", async () => {
  const failure = flagError(new Error("late source failure"));
  let tailReads = 0;
  const reader = new CollectionReader<number>(
    {
      getFirstPage: () => ({
        results: [[1, 2], null, [3], []],
        next() {
          tailReads++;
          return Promise.resolve({
            results: [[4], [999], failure, [999]],
            next: false as const,
          });
        },
      }),
    },
    4,
  );
  reader.retainRows();
  assert.deepEqual(await reader.take(1), [[1], null, [3], []]);
  const full = reader.fullRows();
  assert.equal(reader.fullRows(), full);
  assert.equal(tailReads, 1);
  reader.close();
  assert.deepEqual(await full, [[1, 2, 4], null, failure, []]);
});

it("streams cached rows during a full read and joins its in-flight page when caught up", async () => {
  const second = Promise.withResolvers<CollectionPage<number>>();
  const third = Promise.withResolvers<CollectionPage<number>>();
  const failure = flagError(new Error("failed after four rows"));
  const targets: (number | null)[] = [];
  const remaining = [
    second.promise,
    third.promise,
    { results: [failure, [14]], next: false as const },
  ];
  const next = ({ targetItemCount }: CollectionPageDemand) => {
    targets.push(targetItemCount);
    return remaining.shift()!;
  };
  const reader = new CollectionReader<number>(
    {
      getFirstPage({ targetItemCount }) {
        targets.push(targetItemCount);
        return { results: [[1, 2], [10]], next };
      },
    },
    2,
  );
  reader.retainRows();
  assert.deepEqual(reader.take(1), [[1], [10]]);
  const full = reader.fullRows();
  assert.deepEqual(reader.nextBatch(), [[2], []]);
  const caughtUp = reader.nextBatch();
  assert.deepEqual(targets, [null, Infinity]);
  second.resolve({ next, results: [[3], [11, 12]] });
  assert.deepEqual(await caughtUp, [[3], [11, 12]]);
  third.resolve({ next, results: [[4], [13]] });
  assert.deepEqual(await full, [failure, [10, 11, 12, 13, 14]]);
  assert.deepEqual(reader.nextBatch(), [[4], [13, 14]]);
  assert.equal(reader.hasMore(0), true);
  assert.equal(reader.hasMore(1), false);
  assert.deepEqual(reader.nextBatch(), [failure, []]);
  assert.equal(reader.hasMore(0), false);
  assert.deepEqual(targets, [null, Infinity, Infinity, Infinity]);
});

it("shares a failure to open the stream with the deferred full list", () => {
  let opened = 0;
  const error = new Error("cannot open collection");
  const scope = new CollectionScope();
  const execution = new CollectionExecution(
    {
      meta: undefined,
      getFirstPage() {
        opened++;
        throw error;
      },
      getData: () => [],
    } satisfies MaterializableCollectionSpec<unknown>,
    1,
    new AbortController().signal,
    { mode: "streamAndMaterialize", dataKeys: new Map(), maxPrefixLength: 0 },
    [1, 2],
    scope,
  );
  assert.deepEqual(execution.openReader(scope, true).take(0), [
    flagError(error),
  ]);
  assert.deepEqual(execution.fullRows(scope), [flagError(error)]);
  assert.equal(opened, 1);
  scope.finish();
});

it("cancels a shared traversal while the deferred rows step waits", async () => {
  const controller = new AbortController();
  const scope = new CollectionScope();
  const tail = Promise.withResolvers<CollectionPage<number>>();
  const events: string[] = [];
  const execution = new CollectionExecution(
    {
      meta: undefined,
      onPrepare() {},
      onClose: () => events.push("close"),
      getFirstPage() {
        events.push("page");
        return {
          results: [[1]],
          next() {
            events.push("page");
            return tail.promise;
          },
        };
      },
      getData: () => [],
      onDestroy: () => events.push("destroy"),
    } satisfies MaterializableCollectionSpec<unknown>,
    1,
    controller.signal,
    { mode: "streamAndMaterialize", dataKeys: new Map(), maxPrefixLength: 0 },
    [1, 2],
    scope,
  );
  const reader = execution.openReader(scope, true);
  reader.take(1);
  reader.claim!();
  const full = execution.fullRows(scope);
  controller.abort();
  await assert.rejects(Promise.resolve(full), /released/);
  tail.reject(new Error("cancelled"));
  scope.finish();
  assert.deepEqual(events, ["page", "page", "close", "destroy"]);
});

it("closes after entering a failing prepare and skips close if prepare was absent", () => {
  const create = (source: MaterializableCollectionSpec<never>) =>
    new CollectionExecution(
      source,
      1,
      new AbortController().signal,
      { mode: "noPages", dataKeys: new Map(), maxPrefixLength: 0 },
      [],
      new CollectionScope(),
    );
  const events: string[] = [];
  const spec = {
    getFirstPage() {
      throw new Error("Unexpected page request");
    },
    onClose() {
      events.push("close");
    },
    onDestroy() {
      events.push("destroy");
    },
  };
  create(spec);
  const error = new Error("prepare failed");
  assert.throws(
    () =>
      create({
        ...spec,
        onPrepare() {
          throw error;
        },
      }),
    error,
  );
  assert.deepEqual(events, ["destroy", "close", "destroy"]);
});

it("closes before destroying a producer with a pending data read", async () => {
  const scope = new CollectionScope();
  const pending = Promise.withResolvers<number[]>();
  const events: string[] = [];
  const execution = new CollectionExecution(
    {
      onPrepare() {},
      getFirstPage: () => assert.fail("Unexpected page request"),
      getData: () => pending.promise,
      onClose: () => events.push("close"),
      onDestroy: () => events.push("destroy"),
    },
    1,
    new AbortController().signal,
    {
      mode: "noPages",
      dataKeys: new Map([["count", "any"]]),
      maxPrefixLength: 0,
    },
    [1],
    scope,
  );
  const count = execution.readData("count");
  scope.finish();
  assert.deepEqual(events, ["close"]);
  pending.resolve([3]);
  assert.deepEqual(await count, [3]);
  assert.deepEqual(events, ["close", "destroy"]);
});

it("destroys once on abort and observes late page and keyed data failures", async () => {
  const controller = new AbortController();
  const pages = Promise.withResolvers<CollectionPage<number>>();
  const data = Promise.withResolvers<number[]>();
  const events: string[] = [];
  const source = {
    meta: undefined,
    onPrepare() {
      events.push("prepare");
    },
    onDestroy() {
      events.push("destroy");
    },
    getFirstPage: () => pages.promise,
    onClose: () => events.push("close"),
    getData() {
      events.push("total");
      return data.promise;
    },
  } satisfies MaterializableCollectionSpec<number, { total: number }>;
  const scope = new CollectionScope();
  const preparation = {
    mode: "streamOnly" as const,
    dataKeys: new Map([["total", "any"]] as const),
    maxPrefixLength: 1,
  };
  const execution = new CollectionExecution(
    source,
    1,
    controller.signal,
    preparation,
    [1, 2],
    scope,
  );
  const pendingRows = execution.openReader(scope).take(1);
  const pendingData = execution.readData("total");
  assert.equal(execution.readData("total"), pendingData);
  let siblingDestroyed = 0;
  new CollectionExecution(
    {
      getFirstPage: () => assert.fail("Unexpected page request"),
      onDestroy: () => siblingDestroyed++,
    },
    1,
    controller.signal,
    preparation,
    [1],
    scope,
  );
  controller.abort();
  assert.equal(siblingDestroyed, 1);
  const failure = new Error("cancelled");
  pages.reject(failure);
  data.reject(failure);
  assert.deepEqual(await pendingRows, [[]]);
  assert.deepEqual(await pendingData, [flagError(failure)]);
  scope.finish();
  assert.deepEqual(events, ["prepare", "total", "close", "destroy"]);
  assert.throws(
    () =>
      new CollectionExecution(
        source,
        1,
        controller.signal,
        preparation,
        [1],
        scope,
      ),
  );
  assert.deepEqual(events, ["prepare", "total", "close", "destroy", "destroy"]);
});
