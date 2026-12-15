import { expect } from "chai";
import { it } from "mocha";

import { constant, grafast, makeGrafastSchema } from "../dist/index.js";
import { assertIterable, endResult } from "./incrementalUtils.ts";

it("streams each pet's owners through the list selected for its type", async () => {
  const cat = { __typename: "Cat" };
  const dog = { __typename: "Dog" };
  const human = { __typename: "Human", id: "11" };
  const business = { __typename: "Business", id: "21" };
  const schema = makeGrafastSchema({
    typeDefs: /* GraphQL */ `
      type Query {
        pets: [Pet]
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
    enableDeferStream: true,
    objects: {
      Query: { plans: { pets: () => constant([cat, dog]) } },
      Cat: { plans: { owners: () => constant([human]) } },
      Dog: { plans: { owners: () => constant([business]) } },
    },
  });
  const result = await grafast({
    schema,
    source: /* GraphQL */ `
      {
        pets {
          __typename
          owners @stream {
            __typename
            id
          }
        }
      }
    `,
  });
  assertIterable(result);
  const { data, errors } = await endResult(result);
  expect(errors).to.be.undefined;
  expect(data).to.deep.equal({
    pets: [
      { ...cat, owners: [human] },
      { ...dog, owners: [business] },
    ],
  });
});
