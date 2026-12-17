import { once } from "node:events";

import { fetch } from "@whatwg-node/fetch";
import { buildSchema, GraphQLError, parse } from "grafast/graphql";
import { handleErrors } from "grafserv";
import { CloseCode, makeServer } from "graphql-ws";
import WebSocket from "ws";

import { optionsFromConfig } from "../src/options.ts";
import { makeGraphQLWSConfig } from "../src/utils.ts";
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

test("formats errors in place for callers of the public handleErrors helper", () => {
  const payload = { errors: [{ message: "\u001b[31mexample\u001b[0m" }] };
  handleErrors(payload);
  expect(payload.errors).toEqual([{ message: "example" }]);
});

test("masks frozen payloads and every result iterator method", async () => {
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
    completed: Object.freeze([entry]),
  });
  const log = jest.spyOn(console, "error").mockImplementation(() => {});
  try {
    const masked = maskPayload(payload);
    expect(JSON.stringify(masked)).not.toContain(originalError.message);
    expect(log.mock.calls).toContainEqual(
      expect.arrayContaining([
        originalError,
        masked.errors[0].extensions.errorId,
      ]),
    );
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
    const privateError = new Error("connection credentials");
    const error = new GraphQLError(privateError.message, {
      originalError: privateError,
      path: ["event", 1],
    });
    const masked = custom
      ? (err: GraphQLError) => new GraphQLError("Hidden", { path: err.path })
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
    const transport = makeServer({
      ...config,
      onSubscribe: (_ctx, id) => ({
        schema,
        document,
        subscribe: () => {
          if (id === "startup") throw privateError;
          if (id === "factory") {
            return {
              [Symbol.asyncIterator]() {
                throw privateError;
              },
            };
          }
          return (async function* () {
            try {
              yield packet;
              yield {
                hasNext: true,
                incremental: [{ id: "0", errors: [error] }],
              };
              yield {
                hasNext: false,
                completed: [{ id: "0", errors: [error] }],
              };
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
          expect(receive).toBeUndefined();
          receive = callback;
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
        ["events", "next"],
        ["events", "next"],
        ["events", "error"],
      ]);
      expect(messages[2].payload.errors[0].path).toEqual(["event", 1]);
      expect(closed).toBe(1);
      expect(packet.errors[0]).toBe(error);
      const [startup, factory, event, patch, completion, source] = messages.map(
        (frame) => frame.payload,
      );
      for (const errors of [
        startup.errors,
        factory,
        event.errors,
        patch.incremental[0].errors,
        completion.completed[0].errors,
        source,
      ]) {
        expect(errors[0].message).toMatch(
          custom ? /^Hidden$/ : /An error occurred/,
        );
        if (!custom) {
          expect(log.mock.calls).toContainEqual(
            expect.arrayContaining([errors[0].extensions.errorId]),
          );
        }
      }
      if (custom) {
        expect(log).not.toHaveBeenCalled();
      }
    } finally {
      await disconnect(1000, "done");
      log.mockRestore();
    }
  },
);

test("a Node WebSocket close reason stays generic even if maskError throws", async () => {
  const failure = new Error("private error formatter details");
  server = await makeExampleServer({
    grafserv: {
      websockets: true,
      graphqlPath: "/graphql",
      maskError() {
        throw failure;
      },
    },
  });
  const socket = new WebSocket(server.url, "graphql-transport-ws");
  const log = jest.spyOn(console, "error").mockImplementation(() => {});
  try {
    await once(socket, "open");
    const ack = once(socket, "message");
    socket.send(JSON.stringify({ type: "connection_init" }));
    await ack;
    const closed = once(socket, "close");
    socket.send(
      JSON.stringify({
        type: "subscribe",
        id: "1",
        payload: { query: "{ unknownField }" },
      }),
    );
    const [code, reason] = await closed;
    expect(code).toBe(CloseCode.InternalServerError);
    expect(reason.toString()).toBe("Internal server error");
    expect(log).toHaveBeenCalledWith(
      "Error handling WebSocket message",
      failure,
    );
  } finally {
    socket.terminate();
    log.mockRestore();
  }
});
