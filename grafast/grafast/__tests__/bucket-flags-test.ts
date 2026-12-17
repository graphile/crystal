/* eslint-disable graphile-export/exhaustive-deps, graphile-export/export-methods, graphile-export/export-plans, graphile-export/export-instances, graphile-export/export-subclasses, graphile-export/no-nested */
import { expect } from "chai";
import type { AsyncExecutionResult, ExecutionResult } from "graphql";
import { it } from "mocha";

import {
  constant,
  each,
  flagError,
  grafast,
  lambda,
  makeGrafastSchema,
  type Step,
} from "../dist/index.js";
import { resolveStreamDefer, streamToArray } from "./incrementalUtils.ts";

for (const withError of [false, true]) {
  it(`skips nulls in combined lists ${withError ? "with" : "without"} an item error`, async () => {
    const human = { __typename: "Human", id: "11" };
    const business = { __typename: "Business", id: "21" };
    const missing = withError ? flagError(new Error("Owner failed")) : null;
    const seen: unknown[] = [];
    const schema = makeGrafastSchema({
      typeDefs: /* GraphQL */ `
        type Query {
          pets: [Pet!]!
        }
        interface Pet {
          owners: [Owner]
        }
        type Cat implements Pet {
          owners: [Owner]
        }
        type Dog implements Pet {
          owners: [Owner]
        }
        interface Owner {
          id: ID!
        }
        type Human implements Owner {
          id: ID!
        }
        type Business implements Owner {
          id: ID!
        }
      `,
      objects: {
        Query: {
          plans: {
            pets: () =>
              constant([{ __typename: "Cat" }, { __typename: "Dog" }]),
          },
        },
        Cat: { plans: { owners: () => constant([human, null]) } },
        Dog: { plans: { owners: () => constant([missing, business]) } },
      },
      interfaces: {
        Owner: {
          planType($specifier: Step<typeof human>) {
            const $__typename = lambda($specifier, (owner) => {
              seen.push(owner);
              return owner.__typename;
            });
            return { $__typename, planForType: () => $specifier };
          },
        },
      },
    });
    const result = (await grafast({
      schema,
      source: /* GraphQL */ `
        {
          pets {
            __typename
            owners {
              __typename
              id
            }
          }
        }
      `,
    })) as ExecutionResult;
    expect(result.data).to.deep.equal({
      pets: [
        { __typename: "Cat", owners: [human, null] },
        { __typename: "Dog", owners: [null, business] },
      ],
    });
    if (withError) {
      expect(result.errors).to.have.length(1);
      expect(result.errors![0]).to.deep.include({
        message: "Owner failed",
        path: ["pets", 1, "owners", 0],
      });
    } else {
      expect(result.errors).to.be.undefined;
    }
    expect(seen).to.have.deep.members([human, business]);
  });
}

it("preserves errors from unary dependencies of deferred fields", async () => {
  const schema = makeGrafastSchema({
    typeDefs: /* GraphQL */ `
      type Query {
        value: String
      }
    `,
    enableDeferStream: true,
    objects: {
      Query: {
        plans: {
          value() {
            const $failed = constant(flagError(new Error("Lookup failed")));
            return lambda($failed, () => "unexpected");
          },
        },
      },
    },
  });
  const result = await grafast({
    schema,
    source: /* GraphQL */ `
      {
        __typename
        ... @defer {
          value
        }
      }
    `,
  });
  const [, deferred] = (await streamToArray(result)) as AsyncExecutionResult[];
  expect(deferred.data).to.deep.equal({ value: null });
  expect(deferred.errors).to.have.length(1);
  expect(deferred.errors![0]).to.deep.include({
    message: "Lookup failed",
    path: ["value"],
  });
});

it("preserves per-parent errors in deferred and streamed fields", async () => {
  // Share the lookup across all 3 selections. Only the second parent fails.
  const lookup = (id: number) =>
    id === 2 ? flagError(new Error("Lookup failed")) : id;
  const value = ($parent: Step<number>) => lambda($parent, lookup, true);
  const schema = makeGrafastSchema({
    typeDefs: /* GraphQL */ `
      type Query {
        parents: [Parent!]!
      }
      type Parent {
        value: Int
        copies: [Int]!
      }
    `,
    enableDeferStream: true,
    objects: {
      Query: { plans: { parents: () => constant([1, 2]) } },
      Parent: {
        plans: {
          value,
          copies($parent: Step<number>) {
            const $items = lambda($parent, () => [0, 1, 2]);
            return each($items, () => value($parent));
          },
        },
      },
    },
  });
  const result = await grafast({
    schema,
    source: /* GraphQL */ `
      {
        parents {
          value
          copies @stream(initialCount: 1)
          ... @defer {
            copy: value
          }
        }
      }
    `,
  });
  const payloads = (await streamToArray(result)) as AsyncExecutionResult[];
  const { data, errors } = resolveStreamDefer(payloads);
  expect(data).to.deep.equal({
    parents: [
      { value: 1, copy: 1, copies: [1, 1, 1] },
      { value: null, copy: null, copies: [null, null, null] },
    ],
  });
  expect(
    errors?.map(({ message, path }) => ({ message, path })),
  ).to.have.deep.members([
    { message: "Lookup failed", path: ["parents", 1, "value"] },
    { message: "Lookup failed", path: ["parents", 1, "copy"] },
    { message: "Lookup failed", path: ["parents", 1, "copies", 0] },
    { message: "Lookup failed", path: ["parents", 1, "copies", 1] },
    { message: "Lookup failed", path: ["parents", 1, "copies", 2] },
  ]);
});
