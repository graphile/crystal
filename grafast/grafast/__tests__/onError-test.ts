/* eslint-disable graphile-export/exhaustive-deps, graphile-export/export-methods, graphile-export/export-plans, graphile-export/export-instances, graphile-export/export-subclasses, graphile-export/no-nested */
import { expect } from "chai";
import { resolvePreset } from "graphile-config";
import { type ExecutionResult } from "graphql";
import { it } from "mocha";

import {
  constant,
  context,
  flagError,
  get,
  grafast,
  GraphQLSpecifiedErrorBehaviors,
  lambda,
  list,
  loadOne,
  makeGrafastSchema,
  sideEffect,
  Step,
} from "../dist/index.js";

const resolvedPreset = resolvePreset({});
const requestContext = {};

it("preserves list indexes across clean and filtered nullable boundaries", async () => {
  const schema = makeGrafastSchema({
    typeDefs: "type Query { items: [Item] } type Item { id: Int! }",
    objects: {
      Query: { plans: { items: ($root) => get($root, "items") } },
    },
  });
  const source = "{ items { id } }";
  const first = { id: 1 };
  const last = { id: 3 };
  const clean = await grafast({
    schema,
    source,
    rootValue: { items: [first, { id: 2 }, last] },
  });
  expect(clean).to.deep.equal({ data: { items: [first, { id: 2 }, last] } });
  const failed = flagError(new Error("item failed"));
  const withError = (await grafast({
    schema,
    source,
    rootValue: { items: [first, failed, last] },
  })) as ExecutionResult;
  expect(withError.data).to.deep.equal({ items: [first, null, last] });
  expect(withError.errors).to.have.length(1);
  expect(withError.errors![0].path).to.deep.equal(["items", 1]);
  const sparse = await grafast({
    schema,
    source,
    rootValue: { items: [first, null, failed, last] },
  });
  expect(sparse).to.deep.include({
    data: { items: [first, null, null, last] },
  });
  expect((sparse as ExecutionResult).errors![0].path).to.deep.equal([
    "items",
    2,
  ]);
});

it("keeps nested load results aligned when a nullable child is missing", async () => {
  const loadChild = (ids: readonly number[]) =>
    ids.map((id) => (id === 2 ? null : { id: id + 10 }));
  const schema = makeGrafastSchema({
    typeDefs:
      "type Query { items: [Item] } type Item { id: Int!, child: Item }",
    objects: {
      Query: { plans: { items: ($root) => get($root, "items") } },
      Item: {
        plans: {
          child: ($item) =>
            loadOne(get($item, "id") as Step<number>, loadChild),
        },
      },
    },
  });
  const source = "{ items { id child { id } } }";
  for (const ids of [
    [1, 3],
    [1, 2, 3],
  ]) {
    const result = await grafast({
      schema,
      source,
      rootValue: { items: ids.map((id) => ({ id })) },
    });
    expect(result).to.deep.equal({
      data: {
        items: ids.map((id) => ({
          id,
          child: id === 2 ? null : { id: id + 10 },
        })),
      },
    });
  }
});

declare global {
  namespace Grafast {
    interface Context {
      me?: {
        id: number;
        name: string;
        nonNullable: unknown;
        nullable: unknown;
        nonNullableList: unknown;
        nullableList: unknown;
      };
    }
  }
}

const schema = makeGrafastSchema({
  typeDefs: /* GraphQL */ `
    type Query {
      me: User
    }
    type User {
      id: Int!
      name: String!
      nonNullable: Int!
      nullable: Int
      nonNullableList: [Int!]!
      nullableList: [Int]
      throwNonNullable: Int!
      throwNullable: Int
      friends: [User!]
    }
  `,
  objects: {
    Query: {
      plans: {
        me() {
          return get(context(), "me");
        },
      },
    },
    User: {
      plans: {
        friends($user) {
          return list([
            constant({
              id: 99,
              name: "Test",
              nonNullable: 99,
              nonNullableList: [],
            }),
            $user,
          ]);
        },
        throwNonNullable($user: Step) {
          return lambda($user, () => {
            throw new Error("Threw in non-nullable field");
          });
        },
        throwNullable($user: Step) {
          return lambda($user, () => {
            throw new Error("Threw in nullable field");
          });
        },
      },
    },
  },
  enableDeferStream: true,
});

function throwOnUnhandledRejections(callback: () => Promise<void>) {
  return async () => {
    let failed: Error | undefined;
    function fail(e: Error) {
      console.error(`UNHANDLED PROMISE REJECTION: ${e}`);
      failed = e;
    }
    process.on("unhandledRejection", fail);
    try {
      return await callback();
    } finally {
      process.off("unhandledRejection", fail);
      if (failed) {
        failed = undefined;
        // eslint-disable-next-line no-unsafe-finally
        throw new Error(`Unhandled promise rejection occurred`);
      }
    }
  };
}

GraphQLSpecifiedErrorBehaviors.forEach((onError) => {
  describe(`onError=${onError}`, () => {
    it(
      "handles null in non-nullable position",
      throwOnUnhandledRejections(async () => {
        const source = /* GraphQL */ `
          {
            me {
              id
              nonNullable
              nullable
              name
            }
          }
        `;
        const result = (await grafast({
          schema,
          source,
          onError,
          contextValue: {
            me: {
              id: 42,
              nonNullable: null,
              nullable: null,
              name: "Benjie",
            },
          },
          requestContext,
          resolvedPreset,
        })) as ExecutionResult;

        // All error modes expect the same errors:
        expect(result.errors).to.have.length(1);
        expect(result.errors![0]).to.deep.include({
          message:
            "Cannot return null for non-nullable field User.nonNullable.",
          path: ["me", "nonNullable"],
        });

        switch (onError) {
          case "PROPAGATE": {
            expect(result.data).to.deep.equal({
              me: null,
            });
            break;
          }
          case "NULL": {
            expect(result.data).to.deep.equal({
              me: {
                id: 42,
                nonNullable: null,
                nullable: null,
                name: "Benjie",
              },
            });
            break;
          }
          case "HALT": {
            expect(result.data).to.equal(null);
            break;
          }
          default: {
            const never: never = onError;
            throw new Error(`Unexpected onError: ${never}`);
          }
        }
      }),
    );

    it(
      "handles null in nullable position",
      throwOnUnhandledRejections(async () => {
        const source = /* GraphQL */ `
          {
            me {
              id
              nonNullable
              nullable
              name
            }
          }
        `;
        const result = (await grafast({
          schema,
          source,
          onError,
          contextValue: {
            me: {
              id: 42,
              nonNullable: 27,
              nullable: null,
              name: "Benjie",
            },
          },
          requestContext,
          resolvedPreset,
        })) as ExecutionResult;

        expect(result.errors).to.be.undefined;
        expect(result.data).to.deep.equal({
          me: {
            id: 42,
            nonNullable: 27,
            nullable: null,
            name: "Benjie",
          },
        });
      }),
    );

    it(
      "handles coercion failure in non-nullable position",
      throwOnUnhandledRejections(async () => {
        const source = /* GraphQL */ `
          {
            me {
              id
              nonNullable
              nullable
              name
            }
          }
        `;
        const result = (await grafast({
          schema,
          source,
          onError,
          contextValue: {
            me: {
              id: 42,
              nonNullable: "NOT A NUMBER",
              nullable: null,
              name: "Benjie",
            },
          },
          requestContext,
          resolvedPreset,
        })) as ExecutionResult;

        // All error modes expect the same errors:
        expect(result.errors).to.have.length(1);
        expect(result.errors![0]).to.deep.include({
          message: `Int cannot represent non-integer value: "NOT A NUMBER"`,
          path: ["me", "nonNullable"],
        });

        switch (onError) {
          case "PROPAGATE": {
            expect(result.data).to.deep.equal({
              me: null,
            });
            break;
          }
          case "NULL": {
            expect(result.data).to.deep.equal({
              me: {
                id: 42,
                nonNullable: null,
                nullable: null,
                name: "Benjie",
              },
            });
            break;
          }
          case "HALT": {
            expect(result.data).to.equal(null);
            break;
          }
          default: {
            const never: never = onError;
            throw new Error(`Unexpected onError: ${never}`);
          }
        }
      }),
    );

    it(
      "handles thrown error in nullable position",
      throwOnUnhandledRejections(async () => {
        const source = /* GraphQL */ `
          {
            me {
              id
              throwNullable
              name
            }
          }
        `;
        const result = (await grafast({
          schema,
          source,
          onError,
          contextValue: {
            me: {
              id: 42,
              name: "Benjie",
            },
          },
          requestContext,
          resolvedPreset,
        })) as ExecutionResult;

        // All error modes expect the same errors:
        expect(result.errors).to.have.length(1);
        expect(result.errors![0]).to.deep.include({
          message: `Threw in nullable field`,
          path: ["me", "throwNullable"],
        });

        switch (onError) {
          case "NULL":
          case "PROPAGATE": {
            expect(result.data).to.deep.equal({
              me: {
                id: 42,
                throwNullable: null,
                name: "Benjie",
              },
            });
            break;
          }
          case "HALT": {
            expect(result.data).to.equal(null);
            break;
          }
          default: {
            const never: never = onError;
            throw new Error(`Unexpected onError: ${never}`);
          }
        }
      }),
    );

    it(
      "handles thrown error in non-nullable position",
      throwOnUnhandledRejections(async () => {
        const source = /* GraphQL */ `
          {
            me {
              id
              throwNonNullable
              name
            }
          }
        `;
        const result = (await grafast({
          schema,
          source,
          onError,
          contextValue: {
            me: {
              id: 42,
              name: "Benjie",
            },
          },
          requestContext,
          resolvedPreset,
        })) as ExecutionResult;

        // All error modes expect the same errors:
        expect(result.errors).to.have.length(1);
        expect(result.errors![0]).to.deep.include({
          message: `Threw in non-nullable field`,
          path: ["me", "throwNonNullable"],
        });

        switch (onError) {
          case "NULL": {
            expect(result.data).to.deep.equal({
              me: {
                id: 42,
                throwNonNullable: null,
                name: "Benjie",
              },
            });
            break;
          }
          case "PROPAGATE": {
            expect(result.data).to.deep.equal({
              me: null,
            });
            break;
          }
          case "HALT": {
            expect(result.data).to.equal(null);
            break;
          }
          default: {
            const never: never = onError;
            throw new Error(`Unexpected onError: ${never}`);
          }
        }
      }),
    );

    it(
      "handles null in non-nullable list position",
      throwOnUnhandledRejections(async () => {
        const source = /* GraphQL */ `
          {
            me {
              id
              nonNullableList
              nullableList
              name
            }
          }
        `;
        const result = (await grafast({
          schema,
          source,
          onError,
          contextValue: {
            me: {
              id: 42,
              nonNullableList: [1, 1, 2, null, 5],
              nullableList: null,
              name: "Benjie",
            },
          },
          requestContext,
          resolvedPreset,
        })) as ExecutionResult;

        // All error modes expect the same errors:
        expect(result.errors).to.have.length(1);
        expect(result.errors![0]).to.deep.include({
          message:
            "Cannot return null for non-nullable field User.nonNullableList.",
          path: ["me", "nonNullableList", 3],
        });

        switch (onError) {
          case "PROPAGATE": {
            expect(result.data).to.deep.equal({
              me: null,
            });
            break;
          }
          case "NULL": {
            expect(result.data).to.deep.equal({
              me: {
                id: 42,
                nonNullableList: [1, 1, 2, null, 5],
                nullableList: null,
                name: "Benjie",
              },
            });
            break;
          }
          case "HALT": {
            expect(result.data).to.equal(null);
            break;
          }
          default: {
            const never: never = onError;
            throw new Error(`Unexpected onError: ${never}`);
          }
        }
      }),
    );

    it(
      "handles null in non-nullable position inside a non-nullable list position",
      throwOnUnhandledRejections(async () => {
        const source = /* GraphQL */ `
          {
            me {
              id
              name
              friends {
                id
                name
                nonNullableList
                nullableList
              }
            }
          }
        `;
        const result = (await grafast({
          schema,
          source,
          onError,
          contextValue: {
            me: {
              id: 42,
              nonNullableList: [1, 1, 2, null, 5],
              nullableList: null,
              name: "Benjie",
            },
          },
          requestContext,
          resolvedPreset,
        })) as ExecutionResult;

        // All error modes expect the same errors:
        expect(result.errors).to.have.length(1);
        expect(result.errors![0]).to.deep.include({
          message:
            "Cannot return null for non-nullable field User.nonNullableList.",
          path: ["me", "friends", 1, "nonNullableList", 3],
        });

        switch (onError) {
          case "PROPAGATE": {
            expect(result.data).to.deep.equal({
              me: {
                id: 42,
                name: "Benjie",
                friends: null,
              },
            });
            break;
          }
          case "NULL": {
            expect(result.data).to.deep.equal({
              me: {
                id: 42,
                name: "Benjie",
                friends: [
                  {
                    id: 99,
                    name: "Test",
                    nonNullableList: [],
                    nullableList: null,
                  },
                  {
                    id: 42,
                    name: "Benjie",
                    nonNullableList: [1, 1, 2, null, 5],
                    nullableList: null,
                  },
                ],
              },
            });
            break;
          }
          case "HALT": {
            expect(result.data).to.equal(null);
            break;
          }
          default: {
            const never: never = onError;
            throw new Error(`Unexpected onError: ${never}`);
          }
        }
      }),
    );
  });
});

it("preserves item positions and error paths as nulls change between requests", async () => {
  const schema = makeGrafastSchema({
    typeDefs: /* GraphQL */ `
      type Query {
        items: [Item]!
      }
      type Item {
        id: Int!
      }
    `,
    objects: {
      Query: { plans: { items: ($root) => get($root, "items") } },
    },
  });
  const source = /* GraphQL */ `
    {
      items {
        id
      }
    }
  `;
  const first = { id: 1 };
  const last = { id: 3 };
  const failed = flagError(new Error("Item failed"));
  for (const items of [
    [first, failed, last],
    [null, first, failed, last],
  ]) {
    const result = (await grafast({
      schema,
      source,
      rootValue: { items },
    })) as ExecutionResult;
    expect(result.data).to.deep.equal({
      items: items.map((item) => (item === failed ? null : item)),
    });
    expect(result.errors).to.have.length(1);
    expect(result.errors![0].path).to.deep.equal([
      "items",
      items.indexOf(failed),
    ]);
  }
});

it("skips a nullable child when its parent's side effect fails", async () => {
  const seen: number[] = [];
  const schema = makeGrafastSchema({
    typeDefs: /* GraphQL */ `
      type Query {
        items: [Item!]!
      }
      type Item {
        id: Int!
        child: Child
      }
      type Child {
        id: Int!
      }
    `,
    objects: {
      Query: { plans: { items: ($root) => get($root, "items") } },
      Item: {
        plans: {
          child($item: Step<{ id: number; child: { id: number } }>) {
            const $child = get($item, "child");
            sideEffect($item, ({ id }) => {
              if (id === 2) throw new Error("Side effect failed");
            });
            return $child;
          },
        },
      },
      Child: {
        plans: {
          id: ($child: Step<{ id: number }>) =>
            lambda($child, ({ id }) => {
              seen.push(id);
              return id;
            }),
        },
      },
    },
  });
  const items = [1, 2, 3].map((id) => ({ id, child: { id: id + 10 } }));
  const result = (await grafast({
    schema,
    source: /* GraphQL */ `
      {
        items {
          id
          child {
            id
          }
        }
      }
    `,
    rootValue: { items },
  })) as ExecutionResult;
  expect(result.data).to.deep.equal({
    items: [items[0], { id: 2, child: null }, items[2]],
  });
  expect(result.errors).to.have.length(1);
  expect(result.errors![0].path).to.deep.equal(["items", 1, "child"]);
  expect(seen).to.have.members([11, 13]);
});
