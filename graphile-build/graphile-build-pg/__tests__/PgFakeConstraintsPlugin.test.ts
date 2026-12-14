import { PgFakeConstraintsPlugin } from "../dist/plugins/PgFakeConstraintsPlugin.js";
import type {} from "../dist/plugins/PgIntrospectionPlugin.js";

const hook =
  PgFakeConstraintsPlugin.gather?.hooks?.pgIntrospection_introspection;
if (typeof hook !== "function") {
  throw new Error("PgFakeConstraintsPlugin introspection hook is not defined");
}

function makeContext(
  options: {
    schemas?: string[];
    multipass?: boolean;
    target?: boolean;
    targetAttributes?: boolean;
    tag?: string;
  } = {},
) {
  const localAttribute = { attname: "parent_id", attnum: 1 };
  const foreignAttribute = { attname: "id", attnum: 1 };
  const localConstraints: any[] = [];
  const foreignConstraints: any[] = [];
  const target = {
    _id: "2",
    getNamespace: () => ({ nspname: "private" }),
    getTagsAndDescription: () => ({ tags: {} }),
    getAttributes: () =>
      options.targetAttributes === false ? [] : [foreignAttribute],
    getConstraints: () => [
      { contype: "p", conkey: [1], getAttributes: () => [foreignAttribute] },
    ],
    getForeignConstraints: () => foreignConstraints,
  };
  const source = {
    _id: "1",
    relnamespace: "10",
    relname: "child",
    getNamespace: () => ({ nspname: "app" }),
    getTagsAndDescription: () => ({
      tags: {
        foreignKey: options.tag ?? "(parent_id) references private.parent(id)",
      },
    }),
    getAttributes: () => [localAttribute],
    getConstraints: () => localConstraints,
    getForeignConstraints: () => [],
  };
  const introspection = {
    classes: options.target ? [source, target] : [source],
    attributes: [],
    constraints: [] as any[],
  };
  const info = {
    options:
      options.multipass === undefined
        ? {}
        : { pgMultipassIntrospection: options.multipass },
    resolvedPreset: {
      pgServices: [{ name: "main", schemas: options.schemas ?? ["app"] }],
    },
    helpers: {
      pgIntrospection: {
        getClassByName: jest.fn(async () =>
          options.target ? target : undefined,
        ),
      },
    },
    lib: { sql: { escapeSqlIdentifier: (s: string) => s } },
    state: { fakeId: 0 },
    process: jest.fn(),
  };
  return { info, introspection };
}

afterEach(() => jest.restoreAllMocks());

test("ignores a missing foreign table outside the configured schemas", async () => {
  const { info, introspection } = makeContext({ multipass: true });
  const log = jest.spyOn(console, "error").mockImplementation(() => {});
  await hook(info as never, { serviceName: "main", introspection } as never);
  expect(log).not.toHaveBeenCalled();
  expect(introspection.constraints).toHaveLength(0);
});

test("logs a missing foreign table in a configured schema", async () => {
  const { info, introspection } = makeContext({
    schemas: ["app", "private"],
    multipass: true,
  });
  const log = jest.spyOn(console, "error").mockImplementation(() => {});
  await hook(info as never, { serviceName: "main", introspection } as never);
  expect(log).toHaveBeenCalledWith(
    expect.stringContaining(
      "private.parent' was not found in the introspection results",
    ),
  );
  expect(introspection.constraints).toHaveLength(0);
});

test.each([undefined, false])(
  "retains the missing-table error in single-pass mode (option: %s)",
  async (multipass) => {
    const { info, introspection } = makeContext({ multipass });
    await expect(
      hook(info as never, { serviceName: "main", introspection } as never),
    ).rejects.toThrow(/referenced non-existent table\/view 'private.parent'/);
  },
);

test.each([
  "(parent_id) references private.parent(id)",
  "(parent_id) references private.parent",
])("creates the constraint for a discovered target (%s)", async (tag) => {
  const { info, introspection } = makeContext({
    multipass: true,
    target: true,
    tag,
  });
  await hook(info as never, { serviceName: "main", introspection } as never);
  expect(introspection.constraints).toHaveLength(1);
  const [fk] = introspection.constraints;
  expect(fk.confrelid).toBe("2");
  expect(fk.getAttributeNames()).toEqual(["parent_id"]);
  expect(fk.getForeignAttributeNames()).toEqual(["id"]);
  expect(fk.getForeignAttributeNames()).toBe(fk.getForeignAttributeNames());
});

test.each([{ schemas: ["app"] }, { schemas: ["app", "private"] }])(
  "ignores a target whose attributes were not introspected (schemas: $schemas)",
  async ({ schemas }) => {
    const { info, introspection } = makeContext({
      schemas,
      multipass: true,
      target: true,
      targetAttributes: false,
    });
    const log = jest.spyOn(console, "error").mockImplementation(() => {});
    await hook(info as never, { serviceName: "main", introspection } as never);
    expect(log).not.toHaveBeenCalled();
    expect(introspection.constraints).toHaveLength(0);
  },
);

test("still rejects invalid smart-tag syntax", async () => {
  const { info, introspection } = makeContext({ tag: "invalid" });
  await expect(
    hook(info as never, { serviceName: "main", introspection } as never),
  ).rejects.toThrow(/Invalid @foreignKey syntax/);
});
