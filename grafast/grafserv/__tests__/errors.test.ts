import { fetch } from "@whatwg-node/fetch";

import { makeExampleServer } from "./exampleServer.ts";

let server: Awaited<ReturnType<typeof makeExampleServer>> | null = null;

afterEach(() => {
  server?.release();
  server = null;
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

test("formats errors in place for callers of the public handleErrors helper", async () => {
  const { handleErrors } = await import("grafserv");
  const payload = { errors: [{ message: "\u001b[31mexample\u001b[0m" }] };
  handleErrors(payload);
  expect(payload.errors).toEqual([{ message: "example" }]);
});

test("masks frozen payloads and every result iterator method", async () => {
  const { GraphQLError } = await import("grafast/graphql");
  const { optionsFromConfig } = await import("../src/options.ts");
  const { maskPayload, maskIterator } = optionsFromConfig(
    {} as GraphileConfig.ResolvedPreset,
  );
  const originalError = new Error("private database details");
  const errors = Object.freeze([
    new GraphQLError(originalError.message, {
      originalError,
      path: ["rows", 1],
    }),
  ]);
  const entry = Object.freeze({ __proto__: null, id: "0", errors });
  const clean = Object.freeze({ id: "1", items: [42] });
  const payload = Object.freeze({
    __proto__: null,
    errors,
    incremental: Object.freeze([entry, clean]),
    completed: Object.freeze([{ id: "0", errors }]),
  });
  const log = jest.spyOn(console, "error").mockImplementation(() => {});
  try {
    const masked = maskPayload(payload);
    expect(JSON.stringify(masked)).not.toContain(originalError.message);
    expect(Object.getPrototypeOf(masked)).toBe(null);
    expect(Object.getPrototypeOf(masked.incremental[0])).toBe(null);
    expect(Object.getPrototypeOf(masked.completed[0])).toBe(Object.prototype);
    expect(masked.incremental[0].errors[0].path).toEqual(["rows", 1]);
    expect(masked.incremental[1]).toBe(clean);
    expect(payload.completed[0].errors).toBe(errors);
    const completion = { done: true, value: payload };
    for (const method of ["next", "return", "throw"] as const) {
      const finished = maskIterator({
        [method]: async () => completion,
      } as any);
      expect(await finished[method](undefined)).toBe(completion);
      for (const run of [
        () => {
          throw originalError;
        },
        () => Promise.reject(originalError),
        () => Promise.resolve({ done: false, value: payload }),
      ]) {
        const iterator = maskIterator({ [method]: run } as any);
        const outcome = await iterator[method](undefined).then(
          (result) => result.value,
          (error) => ({ errors: [error] }),
        );
        expect(JSON.stringify(outcome)).not.toContain(originalError.message);
        expect(outcome.errors[0].message).toContain("An error occurred");
      }
    }
  } finally {
    log.mockRestore();
  }
});

test.each([false, true])(
  "masks subscription startup, event and source errors on the wire (custom masker: %s)",
  async (custom) => {
    const { makeServer } = await import("graphql-ws");
    const { buildSchema, GraphQLError, parse } = await import(
      "grafast/graphql"
    );
    const { makeGraphQLWSConfig } = await import("../src/utils.ts");
    const { optionsFromConfig } = await import("../src/options.ts");
    const privateError = new Error("connection credentials");
    const error = new GraphQLError(privateError.message, {
      originalError: privateError,
      path: ["event", 1],
    });
    const masked = custom
      ? (err: InstanceType<typeof GraphQLError>) =>
          new GraphQLError("Hidden", { path: err.path })
      : undefined;
    const config = makeGraphQLWSConfig({
      dynamicOptions: optionsFromConfig({
        grafserv: { maskError: masked },
      } as GraphileConfig.ResolvedPreset),
    } as any);
    const schema = buildSchema(
      "type Query { dummy: Int } type Subscription { event: [Int] }",
    );
    const document = parse("subscription { event }");
    const packet = Object.freeze({
      data: { event: [42, null] },
      errors: Object.freeze([error]),
    });
    let closed = 0;
    const reading = Promise.withResolvers<void>();
    const cancelled = Promise.withResolvers<IteratorResult<never>>();
    const cancel = jest.fn(() => {
      cancelled.resolve({ done: true, value: undefined });
      throw privateError;
    });
    const transport = makeServer({
      ...config,
      onSubscribe: (_ctx, id) => ({
        schema,
        document,
        subscribe: () => {
          if (id === "startup") throw privateError;
          if (id === "factory" || id === "cancel") {
            return {
              [Symbol.asyncIterator]() {
                if (id === "factory") throw privateError;
                return {
                  next() {
                    reading.resolve();
                    return cancelled.promise;
                  },
                  return: cancel,
                };
              },
            };
          }
          return (async function* () {
            try {
              yield packet;
              throw error;
            } finally {
              closed++;
            }
          })();
        },
      }),
    });
    const log = jest.spyOn(console, "error").mockImplementation(() => {});
    const frames: any[] = [];
    let receive!: (text: string) => Promise<void>;
    const disconnect = transport.opened(
      {
        protocol: "graphql-transport-ws",
        send: (text) => {
          frames.push(JSON.parse(text));
        },
        close: () => {},
        onMessage: (callback) => {
          receive = async (text) => {
            await callback(text);
          };
        },
      },
      {},
    );
    try {
      await receive(JSON.stringify({ type: "connection_init" }));
      for (const id of ["startup", "factory", "events"])
        await receive(
          JSON.stringify({
            type: "subscribe",
            id,
            payload: { query: "subscription { event }" },
          }),
        );
      expect(JSON.stringify(frames)).not.toContain(privateError.message);
      const messages = frames.filter(
        (frame) => frame.type === "next" || frame.type === "error",
      );
      expect(messages.map((frame) => [frame.id, frame.type])).toEqual([
        ["startup", "next"],
        ["factory", "error"],
        ["events", "next"],
        ["events", "error"],
      ]);
      expect(messages[2].payload.errors[0].path).toEqual(["event", 1]);
      const subscription = receive(
        JSON.stringify({
          type: "subscribe",
          id: "cancel",
          payload: { query: "subscription { event }" },
        }),
      );
      await reading.promise;
      await expect(
        receive(JSON.stringify({ type: "complete", id: "cancel" })),
      ).rejects.toThrow(custom ? /^Hidden$/ : /An error occurred/);
      await subscription;
      expect(cancel).toHaveBeenCalledTimes(1);
      expect(closed).toBe(1);
      expect(packet.errors[0]).toBe(error);
      for (const frame of messages)
        expect((frame.payload.errors ?? frame.payload)[0].message).toMatch(
          custom ? /^Hidden$/ : /An error occurred/,
        );
    } finally {
      await disconnect(1000, "done");
      log.mockRestore();
    }
  },
);
