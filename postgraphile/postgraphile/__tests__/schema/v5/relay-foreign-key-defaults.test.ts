import * as adaptor from "@dataplan/pg/adaptors/pg";
import { grafast } from "grafast";
import { makeSchema } from "graphile-build";
import { assertInputObjectType } from "graphql";

import AmberPreset from "../../../dist/presets/amber.js";
import { PostGraphileRelayPreset } from "../../../dist/presets/relay.js";
import { withPoolClientTransaction } from "../../helpers.ts";

test("Relay create inputs allow omitting a foreign key with a database default", () =>
  withPoolClientTransaction(async (client) => {
    await client.query(`
      create schema relay_default_test;
      create table relay_default_test.warehouse (
        id integer primary key,
        name text not null
      );
      insert into relay_default_test.warehouse values (1, 'Main warehouse');
      create table relay_default_test.shipment (
        id integer generated always as identity primary key,
        warehouse_id integer not null default 1 references relay_default_test.warehouse
      );
      create table relay_default_test.pickup (
        id integer generated always as identity primary key,
        warehouse_id integer not null references relay_default_test.warehouse
      );
    `);
    const { schema, resolvedPreset } = await makeSchema({
      extends: [AmberPreset, PostGraphileRelayPreset],
      pgServices: [
        {
          adaptor,
          name: "main",
          withPgClientKey: "withPgClient",
          pgSettingsKey: "pgSettings",
          schemas: ["relay_default_test"],
          adaptorSettings: {
            poolClient: client,
            poolClientIsInTransaction: true,
          },
        },
      ],
    });
    const shipment = assertInputObjectType(schema.getType("ShipmentInput"));
    const pickup = assertInputObjectType(schema.getType("PickupInput"));
    expect(String(pickup.getFields().warehouseByWarehouseId.type)).toBe("ID!");
    expect(String(shipment.getFields().warehouseByWarehouseId.type)).toBe("ID");

    const result = await grafast({
      schema,
      source: `mutation {
        createShipment(input: { shipment: {} }) {
          shipment { warehouseByWarehouseId { name } }
        }
      }`,
      resolvedPreset,
      requestContext: {},
    });
    expect(result).toEqual({
      data: {
        createShipment: {
          shipment: { warehouseByWarehouseId: { name: "Main warehouse" } },
        },
      },
    });
  }));
