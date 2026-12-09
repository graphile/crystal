/*
 * Compare ordinary GraphQL query performance across 2 built checkouts.
 * A Git worktree can serve as the baseline. Build both checkouts and prepare
 * the PostgreSQL test template before running this from the candidate's root:
 *
 *   node postgraphile/postgraphile/scripts/benchmark-ordinary.mjs /path/to/built/baseline
 *
 * Both checkouts use the same temporary database. The script prints the
 * commit hash before each run's measurements. Set BENCH_STEADY=1 for a
 * longer warm-up and more timed requests.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { Session } from "node:inspector/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";

const root = process.cwd();
const requirePackage = createRequire(
  resolve(root, "postgraphile/postgraphile/package.json"),
);
if (process.argv[2] === "--measure") {
  await measure();
} else {
  if (!process.argv[2])
    throw new Error("Pass the path to a built baseline checkout");
  const baseline = resolve(process.argv[2]);
  const database = await requirePackage(
    "@localrepo/test-helpers",
  ).createTestDatabaseWithPool();
  try {
    await database.pgPool.query(
      readFileSync(
        new URL("../__tests__/kitchen-sink-data.sql", import.meta.url),
        "utf8",
      ),
    );
    const { rows } = await database.pgPool.query(
      "select version(), (select count(*) from c.person) as people, (select count(*) from a.post) as posts",
    );
    console.log(process.version, rows[0]);
    for (const cwd of [baseline, root, root, baseline, baseline, root]) {
      console.log(
        execFileSync("git", ["rev-parse", "--short", "HEAD"], {
          cwd,
          encoding: "utf8",
        }).trim(),
      );
      execFileSync(
        process.execPath,
        ["--expose-gc", fileURLToPath(import.meta.url), "--measure"],
        {
          cwd,
          stdio: "inherit",
          env: {
            ...process.env,
            NODE_ENV: "production",
            GRAPHILE_ENV: "production",
            BENCH_DATABASE: database.connectionString,
          },
        },
      );
    }
  } finally {
    await database.release();
  }
}

async function measure() {
  // Time planning separately from SQL and execution. Install the counter
  // before loading the executor from the checkout being measured.
  const planner = requirePackage(
    resolve(root, "grafast/grafast/dist/establishOperationPlan.js"),
  );
  const establish = planner.establishOperationPlan;
  let planning = [];
  planner.establishOperationPlan = function (...args) {
    const start = performance.now();
    try {
      return establish.apply(this, args);
    } finally {
      planning.push(performance.now() - start);
    }
  };
  const { makeSchema } = requirePackage("postgraphile");
  const amber = requirePackage("postgraphile/presets/amber").default;
  const { makeV4Preset } = requirePackage("postgraphile/presets/v4");
  const { makePgService } = requirePackage("@dataplan/pg/adaptors/pg");
  const { parse } = requirePackage("grafast/graphql");
  const { execute, hookArgs } = requirePackage("grafast");
  const { Pool } = requirePackage("pg");
  const pool = new Pool({ connectionString: process.env.BENCH_DATABASE });
  let statements = 0;
  pool.on("connect", (client) => {
    const query = client.query;
    client.query = function (...args) {
      statements++;
      return query.apply(this, args);
    };
  });
  try {
    const { schema, resolvedPreset } = await makeSchema({
      extends: [amber, makeV4Preset({ simpleCollections: "both" })],
      pgServices: [makePgService({ pool, schemas: ["a", "b", "c"] })],
      schema: { muteWarnings: true },
      gather: { muteWarnings: true },
    });
    async function run(document) {
      const result = await execute(
        await hookArgs({
          schema,
          document,
          resolvedPreset,
          requestContext: {},
          variableValues: {},
        }),
      );
      if (result.errors) throw result.errors[0];
    }
    const queries = {
      flat: "{ allPeopleList { id email } }",
      nested:
        "{ allPeople(first: 4) { nodes { id postsByAuthorId(first: 3) { nodes { id headline } } } } }",
      pageInfo: "{ allPosts(first: 3) { pageInfo { hasNextPage } } }",
    };
    const steady = process.env.BENCH_STEADY === "1";
    const warmups = steady ? 400 : 25;
    const cachedRequests = steady ? 3000 : 400;
    for (const [name, query] of Object.entries(queries)) {
      const document = parse(query);
      for (let i = 0; i < warmups; i++) await run(document);
      planning = [];
      for (let i = 0; i < 60; i++) await run(parse(query));
      const coldPlanMs = median(planning);
      global.gc();
      statements = 0;
      const latencies = [];
      const start = performance.now();
      for (let i = 0; i < cachedRequests; i++) {
        const request = performance.now();
        await run(document);
        latencies.push(performance.now() - request);
      }
      const requestsPerSecond =
        (cachedRequests * 1000) / (performance.now() - start);
      const sqlPerRequest = statements / cachedRequests;
      const session = new Session();
      session.connect();
      let allocatedBytes;
      try {
        await session.post("HeapProfiler.startSampling", {
          samplingInterval: 8192,
          includeObjectsCollectedByMajorGC: true,
          includeObjectsCollectedByMinorGC: true,
        });
        for (let i = 0; i < 200; i++) await run(document);
        const { profile } = await session.post("HeapProfiler.stopSampling");
        allocatedBytes = sampleBytes(profile.head) / 200;
      } finally {
        session.disconnect();
      }
      planning = [];
      global.gc();
      const heap = process.memoryUsage().heapUsed;
      for (let i = 0; i < 400; i++) await run(document);
      planning = [];
      global.gc();
      const retainedBytes = process.memoryUsage().heapUsed - heap;
      console.log(
        JSON.stringify({
          name,
          coldPlanMs,
          cachedMs: median(latencies),
          requestsPerSecond,
          sqlPerRequest,
          allocatedBytes,
          retainedBytes,
        }),
      );
    }
  } finally {
    await pool.end();
  }
}

function median(values) {
  return values.sort((a, z) => a - z)[Math.floor(values.length / 2)];
}
function sampleBytes(node) {
  return node.children.reduce(
    (bytes, child) => bytes + sampleBytes(child),
    node.selfSize,
  );
}
