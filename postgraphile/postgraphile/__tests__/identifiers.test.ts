import type { PgResourceUnique } from "@dataplan/pg";
import { getIdentifierUnique, isIdentifierUnique } from "@dataplan/pg";
import { makePgService } from "@dataplan/pg/adaptors/pg";
import { gather } from "graphile-build";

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
      alter table identifiers.example add column g int unique nulls not distinct
    `);
  }
  const { pgRegistry } = await gather({
    extends: [AmberPreset],
    pgServices: [makePgService({ pool: pgPool, schemas: ["identifiers"] })],
  });
  const { example, alternate, keyless, parent, unconstrained } =
    pgRegistry.pgResources;
  const uniques: readonly PgResourceUnique[] = example.uniques;
  expect(
    uniques
      .filter((key) => isIdentifierUnique(example.codec, key))
      .map((key) => key.attributes.join(","))
      .sort(),
  ).toEqual(nullsNotDistinct ? ["a,b", "e", "g", "id"] : ["a,b", "e", "id"]);
  expect(getIdentifierUnique(example)).toBe(example.primaryUnique);
  expect(example.primaryUnique?.attributes).toEqual(["id"]);
  expect(alternate.primaryUnique).toBeUndefined();
  expect(getIdentifierUnique(alternate)?.attributes).toEqual(["b"]);
  expect(getIdentifierUnique(alternate, false)).toBe(
    getIdentifierUnique(alternate),
  );
  expect(getIdentifierUnique(keyless, false)?.attributes).toEqual(["b"]);
  expect(getIdentifierUnique(keyless)).toBeUndefined();
  expect(getIdentifierUnique(unconstrained, false)).toBeUndefined();
  expect(parent.primaryUnique?.attributes).toEqual(["id"]);
  expect(getIdentifierUnique(parent)).toBeUndefined();
  expect(getIdentifierUnique(parent, false)).toBe(parent.primaryUnique);
});
