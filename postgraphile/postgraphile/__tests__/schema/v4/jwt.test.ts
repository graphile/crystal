import { isScalarType } from "grafast/graphql";
import { decode } from "jsonwebtoken";

import * as core from "./core.ts";

test(
  "prints a schema with a JWT generating mutation",
  core.test(
    __filename,
    "b",
    {
      jwtSecret: "secret",
      jwtPgTypeIdentifier: "b.jwt_token",
    },
    undefined,
    (schema) => {
      const jwt = schema.getType("JwtToken");
      if (!isScalarType(jwt)) throw new Error("Expected JwtToken scalar");
      const claims = (exp: number | string | null) => {
        const token = jwt.serialize({ exp });
        if (typeof token !== "string") throw new Error("Expected a JWT string");
        return decode(token);
      };
      expect(claims(0)).toMatchObject({ exp: 0 });
      expect(claims("0")).toMatchObject({ exp: 0 });
      expect(() => claims("")).toThrow("JWT exp must be a finite number");
      expect(claims(null)).toMatchObject({ exp: expect.any(Number) });
    },
  ),
);
