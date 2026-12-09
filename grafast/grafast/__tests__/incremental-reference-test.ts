import { strict as assert } from "node:assert";

import { IncrementalResult } from "@localrepo/test-helpers";
import {
  buildSchema,
  experimentalExecuteIncrementally,
  GraphQLDeferDirective,
  GraphQLSchema,
  GraphQLStreamDirective,
  parse,
  validate,
} from "graphql-v17";
import { it } from "mocha";

import type { Step } from "../dist/index.js";
import { access, constant, grafast, makeGrafastSchema } from "../dist/index.js";

const typeDefs = /* GraphQL */ `
  type Query {
    posts: [Post!]!
    feed: [Entry]
    lists: [[Int]]
    missing: Post
  }
  interface Entry {
    id: Int!
  }
  type Post implements Entry {
    id: Int!
    count: Int!
    score: Int
  }
`;
const posts = [
  { __typename: "Post", id: 1, count: 7, score: 3 },
  { __typename: "Post", id: 2, count: 9, score: "invalid" },
];
const base = buildSchema(typeDefs);
const reference = new GraphQLSchema({
  ...base.toConfig(),
  directives: [
    ...base.getDirectives(),
    GraphQLDeferDirective,
    GraphQLStreamDirective,
  ],
});
const root = {
  posts,
  feed: posts,
  lists: [[1, 2], null, [], [3]],
  missing: null,
};
function makeSchema() {
  const rows = () => constant(posts);
  return makeGrafastSchema({
    typeDefs,
    enableDeferStream: true,
    interfaces: {
      Entry: {
        planType($input: Step<(typeof posts)[number]>) {
          return {
            $__typename: access($input, "__typename"),
            planForType: () => $input,
          };
        },
      },
    },
    objects: {
      Query: {
        plans: {
          posts: rows,
          feed: rows,
          lists: () => constant(root.lists),
          missing: () => constant(null),
        },
      },
    },
  });
}

type Packet = Parameters<IncrementalResult["apply"]>[0];
async function compose(packets: AsyncIterable<Packet>, initial?: Packet) {
  const composed = new IncrementalResult();
  if (initial !== undefined) composed.apply(initial);
  for await (const packet of packets) composed.apply(packet);
  composed.assertComplete();
  return composed;
}

function summarize(result: Packet | IncrementalResult) {
  return {
    data: structuredClone(result.data),
    errors: (result.errors ?? []).map(({ message, path }) => ({
      message,
      path,
    })),
  };
}

for (const [name, source] of [
  [
    "overlapping fields with contributions at multiple item paths",
    /* GraphQL */ `
      {
        posts {
          id
        }
        ... @defer(label: "counts") {
          posts {
            id
            count
          }
        }
      }
    `,
  ],
  [
    "deferred fields and a nullable field error in later streamed items",
    /* GraphQL */ `
      {
        posts @stream(label: "posts", initialCount: 1) {
          id
          score
          ... @defer(label: "count") {
            count
          }
        }
      }
    `,
  ],
  [
    "unlabelled sibling defers",
    /* GraphQL */ `
      {
        ... @defer {
          a: posts {
            id
          }
        }
        ... @defer {
          b: posts {
            count
          }
        }
      }
    `,
  ],
  [
    "abstract list entries",
    /* GraphQL */ `
      {
        feed @stream(initialCount: 1) {
          id
          ... on Post {
            ... @defer {
              count
            }
          }
        }
      }
    `,
  ],
  [
    "nested lists and a nullable ancestor",
    /* GraphQL */ `
      {
        lists @stream(initialCount: 1)
        missing {
          id
          ... @defer {
            count
          }
        }
      }
    `,
  ],
  [
    "cached directive variables",
    /* GraphQL */ `
      query ($enabled: Boolean!) {
        posts @stream(if: $enabled, initialCount: 1) {
          id
          ... @defer(if: $enabled) {
            count
          }
        }
      }
    `,
  ],
]) {
  it(`matches the composed GraphQL.js v17 result for ${name} with arrays`, async () => {
    const schema = makeSchema();
    const document = parse(source);
    assert.deepEqual(validate(reference, document), []);
    for (const enabled of source.includes("$enabled")
      ? [true, false, true]
      : [true]) {
      const variableValues = { enabled };
      const result = await experimentalExecuteIncrementally({
        schema: reference,
        document,
        rootValue: root,
        variableValues,
      });
      const expected =
        "initialResult" in result
          ? await compose(result.subsequentResults, result.initialResult)
          : result;

      const response = await grafast({
        schema,
        source,
        variableValues,
        onError: "PROPAGATE",
      });
      const actual =
        Symbol.asyncIterator in response ? await compose(response) : response;
      assert.deepEqual(summarize(actual), summarize(expected));
    }
  });
}

it("rejects conflicting streams on the same response key under v17 validation", () => {
  const document = parse(/* GraphQL */ `
    {
      posts @stream(label: "ids", initialCount: 1) {
        id
      }
      ... @defer(label: "counts") {
        posts @stream(label: "rest", initialCount: 1) {
          count
        }
      }
    }
  `);
  const errors = validate(reference, document);
  assert.equal(errors.length, 1);
  assert.match(errors[0].message, /conflict.*stream/i);
});
