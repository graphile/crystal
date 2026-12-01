import { fetch } from "@whatwg-node/fetch";

import { makeExampleServer } from "./exampleServer.ts";

let server: Awaited<ReturnType<typeof makeExampleServer>> | null = null;

afterEach(() => {
  server?.release();
});

test.each([
  [new Error("a particular error"), "a particular error"],
  [null, "Request failed without an error"],
  [false, "Request failed without an error"],
])("reports context failures (%p)", async (reason, message) => {
  const maskError = jest.fn((error) => error);
  server = await makeExampleServer({
    grafserv: {
      graphqlOverGET: true,
      graphqlPath: "/graphql",
      dangerouslyAllowAllCORSRequests: true,
      maskError,
    },
    grafast: {
      context: () => {
        throw reason;
      },
    },
  });
  const res = await fetch(server!.url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/graphql-response+json",
    },
    body: JSON.stringify({ query: "{ __typename }" }),
  });
  const responseBody = await res.json();
  expect(responseBody).toHaveProperty("errors[0].message", message);
  expect(maskError).toHaveBeenCalledTimes(1);
});
