import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";

import { makePgService } from "@dataplan/pg/adaptors/pg";
import { IncrementalResult } from "@localrepo/test-helpers";
import { execute, hookArgs, isAsyncIterable } from "grafast";
import type { DocumentNode } from "grafast/graphql";
import { parse, validate, visit } from "grafast/graphql";
import { StreamDeferPlugin } from "graphile-build";

import { makeSchema } from "../../dist/index.js";
import AmberPreset from "../../dist/presets/amber.js";
import { makeV4Preset } from "../../dist/presets/v4.js";
import { useTestDatabase } from "../database.ts";

type Variables = Record<string, boolean | number>;
const getTestDb = useTestDatabase();
let api: Awaited<ReturnType<typeof makeSchema>>;
let document: DocumentNode;
let ordinary: DocumentNode;
beforeAll(async () => {
  const db = getTestDb();
  await db.pgPool.query(
    await readFile(join(__dirname, "../kitchen-sink-data.sql"), "utf8"),
  );
  await db.pgPool.query(`
    insert into c.person(id, person_full_name, email)
      select i, 'Author ' || i, i || '@example.test' from generate_series(100, 125) i;
    insert into a.post(id, author_id, headline, body)
      select 10000 + i * 10 + j, i, 'Headline ' || i, 'Body ' || j
      from generate_series(100, 125) i, generate_series(1, i % 6) j;
  `);
  api = await makeSchema({
    extends: [AmberPreset, makeV4Preset({ simpleCollections: "both" })],
    plugins: [StreamDeferPlugin],
    pgServices: [makePgService({ pool: db.pgPool, schemas: ["a", "b", "c"] })],
    schema: { muteWarnings: true },
    gather: { muteWarnings: true },
  });
  document = parse(
    await readFile(join(__dirname, "connection.graphql"), "utf8"),
  );
  ordinary = visit(document, {
    Directive(node) {
      if (["defer", "stream"].includes(node.name.value)) return null;
    },
    VariableDefinition(node) {
      if (/^(defer|stream|initialCount)/.test(node.variable.name.value)) {
        return null;
      }
    },
  });

  for (const doc of [document, ordinary]) {
    expect(validate(api.schema, doc)).toEqual([]);
  }
}, 30000);

async function run(
  doc: DocumentNode,
  variableValues: Variables,
  onInitial?: (data: any) => void,
) {
  const args = await hookArgs({
    schema: api.schema,
    resolvedPreset: api.resolvedPreset,
    requestContext: {},
    document: doc,
    variableValues,
  });
  const result = await execute(args);
  if (isAsyncIterable(result)) {
    const composed = new IncrementalResult();
    let initial = true;
    for await (const payload of result) {
      composed.apply(payload);
      if (composed.errors.length > 0) throw composed.errors[0];
      if (initial) {
        initial = false;
        onInitial?.(composed.data);
      }
    }
    if (initial) throw new Error("No payloads!");
    composed.assertComplete();
    return composed.data;
  }
  if (onInitial !== undefined)
    throw new Error("Expected an incremental response");
  if (result.errors) throw result.errors[0];
  return result.data;
}

function seedFromHead(): number {
  const sha = execFileSync("git", ["rev-parse", "HEAD"], {
    cwd: __dirname,
    encoding: "utf8",
  });
  return parseInt(sha.slice(0, 8), 16);
}

function variablesFor(mask: number): Variables {
  const variables: Variables = { first: 2 };
  for (let i = 1; i <= 7; i++) {
    variables[`skip${i}`] = Boolean(mask & (1 << (i - 1)));
    variables[`defer${i}`] = Boolean(mask & (1 << (i + 6)));
  }
  // Exercise nested defers separately from the streamed export below.
  return variables;
}

it(
  "assembles conditional payloads in delivery order",
  async () => {
    const exhaustive = process.env.POSTGRAPHILE_STREAM_SWEEP === "all";
    const seed =
      process.env.TEST_SEED === undefined
        ? seedFromHead()
        : Number(process.env.TEST_SEED);
    if (!Number.isSafeInteger(seed) || seed < 0 || seed > 0xffffffff) {
      throw new Error("Expected TEST_SEED to be an unsigned 32-bit integer");
    }
    const baselines = new Map<number, unknown>();
    for (let i = 0; i < (exhaustive ? 16384 : 128); i++) {
      // Affine permutation modulo 2^14: the odd stride visits every mask once.
      // The seed varies the defer flags paired with the first 128 skip masks.
      const mask = (i * 40503 + seed) & 16383;
      const skipMask = mask & 127;
      const variables = variablesFor(mask);
      if (!baselines.has(skipMask)) {
        baselines.set(skipMask, await run(ordinary, variables));
      }
      let deadline: NodeJS.Timeout | undefined;
      try {
        const result = await Promise.race([
          run(document, variables),
          new Promise<never>((_, reject) => {
            deadline = setTimeout(
              () => reject(new Error("Timed out waiting for payloads")),
              6000,
            );
          }),
        ]);
        const expected = baselines.get(skipMask);
        if (!isDeepStrictEqual(result, expected)) {
          expect(result).toEqual(expected);
        }
      } catch (e) {
        throw new Error(
          `Failed with TEST_SEED=${seed} at mask ${mask}, variables ${JSON.stringify(variables)}`,
          { cause: e },
        );
      } finally {
        clearTimeout(deadline);
      }
    }
  },
  process.env.POSTGRAPHILE_STREAM_SWEEP === "all" ? 1800000 : 30000,
);

(process.env.CI === "true" || process.env.POSTGRAPHILE_STREAM_LARGE === "1"
  ? it
  : it.skip)(
  "streams 100,001 rows with the default configuration (POSTGRAPHILE_STREAM_LARGE=1 yarn workspace postgraphile test:jest --runInBand streaming/connection -t 100,001)",
  async () => {
    await getTestDb().pgPool.query(`
      insert into a.post(id, author_id, headline)
        select author_id * 1000000 + post_number, author_id,
               'Author ' || author_id || ' post ' || post_number
        from generate_series(1, 2) author_id
        cross join lateral generate_series(1, 100010 / author_id) post_number
    `);
    const vars = {
      parents: 2,
      first: 100001,
      stream1: true,
      skip3: true,
      skip4: true,
    };
    const expected = await run(ordinary, vars);
    const data = await run(document, vars, (initial) => {
      expect(initial.myOrganizations).toHaveLength(vars.parents);
      for (const { members } of initial.myOrganizations) {
        expect(members.nodes.length).toBeLessThan(
          Math.min(vars.first, members.totalCount),
        );
      }
    });
    const [john, sara] = data.myOrganizations;
    expect(john.members.nodes).toHaveLength(vars.first);
    expect(john.members.nodes.at(-1).headline).toMatch(/^Author 1 post /);
    expect(sara.members.nodes).toHaveLength(sara.members.totalCount);
    expect(sara.members.nodes.at(-1).headline).toBe("Author 2 post 50005");
    expect(isDeepStrictEqual(data, structuredClone(expected))).toBe(true);
  },
  60000,
);
