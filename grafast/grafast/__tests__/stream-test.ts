/* eslint-disable graphile-export/exhaustive-deps, graphile-export/export-methods, graphile-export/export-plans, graphile-export/export-instances, graphile-export/export-subclasses, graphile-export/no-nested */
import { expect } from "chai";
import { resolvePreset } from "graphile-config";
import type { AsyncExecutionResult } from "graphql";
import { it } from "mocha";

import type {
  ExecutionDetails,
  ExecutionResults,
  PromiseOrDirect,
} from "../dist/index.js";
import {
  constant,
  grafast,
  lambda,
  makeGrafastSchema,
  Step,
} from "../dist/index.js";
import { streamToArray } from "./incrementalUtils.ts";

const resolvedPreset = resolvePreset({});
const requestContext = {};

class SyncListCallbackStep<TIn, TOut extends any[]> extends Step<TOut> {
  isSyncAndSafe = false;
  private callback: (val: TIn) => PromiseOrDirect<TOut>;
  constructor($dep: Step<TIn>, callback: (val: TIn) => PromiseOrDirect<TOut>) {
    super();
    this.callback = callback;
    this.addDependency($dep);
  }
  execute({
    indexMap,
    values: [values0],
    stream,
  }: ExecutionDetails<[TIn]>): ExecutionResults<TOut> {
    const { callback } = this;
    return indexMap((i) => {
      const entry = values0.at(i);
      if (!stream) {
        return callback(entry);
      } else {
        return (async function* () {
          const data = await callback(entry);
          yield* data;
        })();
      }
    });
  }
}

const makeSchema = (useStreamableStep = false) => {
  return makeGrafastSchema({
    typeDefs: /* GraphQL */ `
      type OtherThing {
        id: Int
      }
      type Thing {
        id: Int
        anotherList: [OtherThing!]
      }
      type Query {
        list: [Thing!]
      }
    `,
    objects: {
      Query: {
        plans: {
          list() {
            return constant([1, 2]);
          },
        },
      },
      Thing: {
        plans: {
          id($i: Step<number>) {
            return $i;
          },
          anotherList($i: Step<number>) {
            const cb = (i: number) => [i + 0, i + 1, i + 2];
            if (useStreamableStep) {
              return new SyncListCallbackStep($i, cb);
            } else {
              return lambda($i, cb);
            }
          },
        },
      },
      OtherThing: {
        plans: {
          id($i: Step<number>) {
            return $i;
          },
        },
      },
    },
    enableDeferStream: true,
  });
};

it("streams with streamable step", async () => {
  const source = /* GraphQL */ `
    {
      list {
        id
        anotherList @stream(initialCount: 2) {
          id
        }
      }
    }
  `;
  const schema = makeSchema(true);
  const stream = (await grafast({
    schema,
    source,
    resolvedPreset,
    requestContext,
  })) as AsyncGenerator<AsyncExecutionResult>;
  let payloads: AsyncExecutionResult[] = [];
  for await (const payload of stream) {
    payloads.push(payload);
  }
  expect(payloads).to.have.length(4);
  expect(payloads[0]).to.deep.equal({
    data: {
      list: [
        { id: 1, anotherList: [{ id: 1 }, { id: 2 }] },
        { id: 2, anotherList: [{ id: 2 }, { id: 3 }] },
      ],
    },
    hasNext: true,
  });
  expect(payloads[1]).to.deep.equal({
    path: ["list", 0, "anotherList", 2],
    data: { id: 3 },
    hasNext: true,
  });
  expect(payloads[2]).to.deep.equal({
    path: ["list", 1, "anotherList", 2],
    data: { id: 4 },
    hasNext: true,
  });
  expect(payloads[3]).to.deep.equal({
    hasNext: false,
  });
});

it("streams with non-streamable step", async () => {
  const source = /* GraphQL */ `
    {
      list {
        id
        anotherList @stream(initialCount: 2) {
          id
        }
      }
    }
  `;
  const schema = makeSchema(false);
  const stream = (await grafast({
    schema,
    source,
    resolvedPreset,
    requestContext,
  })) as AsyncGenerator<AsyncExecutionResult>;
  let payloads: AsyncExecutionResult[] = [];
  for await (const payload of stream) {
    payloads.push(payload);
  }
  expect(payloads).to.have.length(4);
  expect(payloads[0]).to.deep.equal({
    data: {
      list: [
        { id: 1, anotherList: [{ id: 1 }, { id: 2 }] },
        { id: 2, anotherList: [{ id: 2 }, { id: 3 }] },
      ],
    },
    hasNext: true,
  });
  expect(payloads[1]).to.deep.equal({
    path: ["list", 0, "anotherList", 2],
    data: { id: 3 },
    hasNext: true,
  });
  expect(payloads[2]).to.deep.equal({
    path: ["list", 1, "anotherList", 2],
    data: { id: 4 },
    hasNext: true,
  });
  expect(payloads[3]).to.deep.equal({
    hasNext: false,
  });
});

it("outputs a constant returned by listItem for each initial and streamed item", async () => {
  class ConstantItemsStep extends SyncListCallbackStep<number, number[]> {
    listItem() {
      return constant(42);
    }
  }

  const schema = makeGrafastSchema({
    typeDefs: "type Query { items: [Int] }",
    objects: {
      Query: {
        plans: {
          items: () => new ConstantItemsStep(constant(1), () => [1, 2]),
        },
      },
    },
    enableDeferStream: true,
  });
  const result = await grafast({ schema, source: "{ items }" });
  expect(result).to.deep.equal({ data: { items: [42, 42] } });

  const payloads = await streamToArray(
    await grafast({ schema, source: "{ items @stream(initialCount: 1) }" }),
  );
  expect(payloads).to.deep.equal([
    { data: { items: [42] }, hasNext: true },
    { path: ["items", 1], data: 42, hasNext: true },
    { hasNext: false },
  ]);
});

it("copies the right parent for each item returned by listItem", async () => {
  class ParentItemsStep extends SyncListCallbackStep<number, number[]> {
    listItem() {
      return this.getDep(0);
    }
  }

  const schema = makeGrafastSchema({
    typeDefs: /* GraphQL */ `
      type Query {
        groups: [Group!]!
      }
      type Group {
        copies: [Group]
        id: Int!
      }
    `,
    objects: {
      Query: { plans: { groups: () => constant([2, 0, 1]) } },
      Group: {
        plans: {
          id: ($group: Step<number>) => $group,
          copies: ($group: Step<number>) =>
            new ParentItemsStep($group, (n) =>
              Array.from({ length: n }, (_, i) => i),
            ),
        },
      },
    },
  });

  const result = await grafast({
    schema,
    source: "{ groups { copies { id } } }",
  });
  expect(result).to.deep.equal({
    data: {
      groups: [
        { copies: [{ id: 2 }, { id: 2 }] },
        { copies: [] },
        { copies: [{ id: 1 }] },
      ],
    },
  });
});
