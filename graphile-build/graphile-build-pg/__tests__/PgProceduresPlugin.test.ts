import * as adaptor from "@dataplan/pg/adaptors/pg";
import { grafast } from "grafast";
import { defaultPreset, makeSchema } from "graphile-build";
import { assertObjectType, getNamedType } from "graphql";

import { defaultPreset as pgPreset } from "../dist/index.js";
import { withPgClientTransaction } from "./helpers.ts";

test("computed fields can return a domain over a composite type", () =>
  withPgClientTransaction(async (client) => {
    await client.query(`
      create schema composite_domain_test;
      create type composite_domain_test.amount_raw as (cents integer);
      create domain composite_domain_test.amount as composite_domain_test.amount_raw
        check ((value).cents >= 0);
      create table composite_domain_test.invoice (
        id integer primary key,
        net_amount composite_domain_test.amount
      );
      create function composite_domain_test.invoice_total(invoice composite_domain_test.invoice)
        returns composite_domain_test.amount language sql stable
        as $$ select row((invoice.net_amount).cents + 50)::composite_domain_test.amount $$;
      create function composite_domain_test.invoice_total_raw(invoice composite_domain_test.invoice)
        returns composite_domain_test.amount_raw language sql stable
        as $$ select row((invoice.net_amount).cents + 50)::composite_domain_test.amount_raw $$;
      insert into composite_domain_test.invoice values (1, row(100)::composite_domain_test.amount);
    `);

    const { schema, resolvedPreset } = await makeSchema({
      extends: [defaultPreset, pgPreset],
      pgServices: [
        {
          adaptor,
          name: "main",
          withPgClientKey: "withPgClient",
          pgSettingsKey: "pgSettings",
          schemas: ["composite_domain_test"],
          adaptorSettings: {
            poolClient: client,
            poolClientIsInTransaction: true,
          },
        },
      ],
    });
    const fields = assertObjectType(schema.getType("Invoice")).getFields();
    expect(getNamedType(fields.totalRaw.type).name).toBe("AmountRaw");
    expect(fields.total).toBeDefined();
    expect(getNamedType(fields.total.type)).toBe(
      getNamedType(fields.netAmount.type),
    );

    const result = await grafast({
      schema,
      source: `{ allInvoices { nodes { netAmount { cents } total { cents } } } }`,
      resolvedPreset,
      requestContext: {},
    });
    expect(result).toEqual({
      data: {
        allInvoices: {
          nodes: [{ netAmount: { cents: 100 }, total: { cents: 150 } }],
        },
      },
    });
  }));
