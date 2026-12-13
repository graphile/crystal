import type { PgResourceUnique } from "@dataplan/pg";
import { getIdentifierUnique, isIdentifierUnique } from "@dataplan/pg";
import { makePgService } from "@dataplan/pg/adaptors/pg";
import { grafast } from "grafast";
import { buildSchema, gather } from "graphile-build";
import { resolvePreset } from "graphile-config";

import AmberPreset from "../dist/presets/amber.js";
import { useTestDatabase } from "./database.ts";

const getTestDb = useTestDatabase();

it("gathers keys that identify a row including null values", async () => {
  const { pgPool } = getTestDb();
  await pgPool.query(`
    create schema identifiers;
    create domain identifiers.required as int not null;
    create table identifiers.example (
      id int primary key,
      a int not null, b int not null, unique (a, b),
      c int unique,
      d identifiers.required unique,
      e identifiers.required not null unique,
      f int not null
    );
    create table identifiers.alternate (a int unique, b int not null unique);
    create table identifiers.subtype () inherits (identifiers.alternate);
    insert into identifiers.alternate values (null, 2), (null, 1);
    create table identifiers.keyless (
      a int constraint z_key unique, b int constraint a_key unique
    );
    create table identifiers.unconstrained (a int);
    create table identifiers.parent (id int primary key);
    create table identifiers.child () inherits (identifiers.parent);
    create unique index partial on identifiers.example(f) where f > 0;
  `);
  const { rows } = await pgPool.query("show server_version_num");
  const nullsNotDistinct = Number(rows[0].server_version_num) >= 150000;
  if (nullsNotDistinct) {
    await pgPool.query(`
      alter table identifiers.example add column g int unique nulls not distinct;
      create table identifiers.peer (rank int unique nulls not distinct, label text not null unique);
      insert into identifiers.peer values (null, 'first'), (1, 'second')
    `);
  }
  const resolvedPreset = resolvePreset({
    extends: [AmberPreset],
    pgServices: [makePgService({ pool: pgPool, schemas: ["identifiers"] })],
  });
  const input = await gather(resolvedPreset);
  const { example, alternate, keyless, parent, unconstrained } =
    input.pgRegistry.pgResources;
  const uniques: readonly PgResourceUnique[] = example.uniques;
  expect(
    uniques
      .filter((key) => isIdentifierUnique(example.codec, key))
      .map((key) => key.attributes.join(","))
      .sort(),
  ).toEqual(nullsNotDistinct ? ["a,b", "e", "g", "id"] : ["a,b", "e", "id"]);
  expect(getIdentifierUnique(example)?.attributes).toEqual(["id"]);
  expect(getIdentifierUnique(alternate)?.attributes).toEqual(["b"]);
  expect(
    getIdentifierUnique(input.pgRegistry.pgResources.subtype)?.attributes,
  ).toEqual(["b"]);
  expect(getIdentifierUnique(alternate, false)).toBe(
    getIdentifierUnique(alternate),
  );
  expect(getIdentifierUnique(keyless, false)?.attributes).toEqual(["b"]);
  expect(getIdentifierUnique(keyless)).toBeUndefined();
  expect(getIdentifierUnique(unconstrained, false)).toBeUndefined();
  expect(getIdentifierUnique(parent)?.attributes).toEqual(["id"]);
  expect(
    isIdentifierUnique(parent.codec, {
      attributes: ["id"],
      isPrimary: true,
      isIdentifier: false,
    }),
  ).toBe(true);
  if (nullsNotDistinct) {
    // The explicit identifier takes precedence over the inferred unique on label.
    expect(
      getIdentifierUnique(input.pgRegistry.pgResources.peer)?.attributes,
    ).toEqual(["rank"]);
  }

  const schema = buildSchema(resolvedPreset, input);
  async function checkPages(
    source: string,
    values: readonly (string | number)[],
  ) {
    let after: string | undefined;
    for (const value of values) {
      const result = await grafast({
        schema,
        resolvedPreset,
        requestContext: {},
        source,
        variableValues: { after },
      });
      if (!("data" in result)) throw new Error(JSON.stringify(result));
      expect(result.errors).toBeUndefined();
      const page = result.data!.page as {
        nodes: { value: string | number }[];
        pageInfo: { endCursor: string };
      };
      expect(page.nodes).toEqual([{ value }]);
      after = page.pageInfo.endCursor;
      expect(typeof after).toBe("string");
    }
  }
  await checkPages(
    `query($after: Cursor) {
    page: allAlternates(orderBy: A_ASC, first: 1, after: $after) {
      nodes { value: b }
      pageInfo { endCursor }
    }
  }`,
    [1, 2],
  );
  if (nullsNotDistinct) {
    await checkPages(
      `query($after: Cursor) {
      page: allPeers(orderBy: RANK_DESC, first: 1, after: $after) {
        nodes { value: label }
        pageInfo { endCursor }
      }
    }`,
      ["first", "second"],
    );
  }
});
