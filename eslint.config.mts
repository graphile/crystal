/// <reference lib="es2023" />
import { glob, readFile } from "node:fs/promises";
import { builtinModules } from "node:module";

import babelParser from "@babel/eslint-parser";
import type { ConfigWithExtends, Plugin } from "@eslint/config-helpers";
import js from "@eslint/js";
import graphql from "@graphql-eslint/eslint-plugin";
import tsParser from "@typescript-eslint/parser";
import type { TSESTree } from "@typescript-eslint/types";
import type { JSSyntaxElement, Rule } from "eslint";
import { defineConfig, globalIgnores } from "eslint/config";
import prettier from "eslint-config-prettier";
import graphileExport from "eslint-plugin-graphile-export";
import importPlugin from "eslint-plugin-import";
import jest from "eslint-plugin-jest";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import tsdoc from "eslint-plugin-tsdoc";
import type * as ESTree from "estree";
import fs from "fs";
import globals from "globals";
import path from "path";
import tseslint from "typescript-eslint";

const __dirname = import.meta.dirname;
const graphileCliRoot = "/utils/graphile/src";
const stripAnsiPath = `${graphileCliRoot}/stripAnsi.ts`;
const builtinModuleNames = new Set(
  builtinModules.flatMap((name) =>
    name.startsWith("node:") ? [name, name.slice("node:".length)] : [name],
  ),
);

function normalizePath(filePath: string) {
  return filePath.replaceAll(path.sep, "/");
}

function isGraphileCliFile(filename: string) {
  const normalized = normalizePath(filename);
  return normalized.includes(graphileCliRoot) && normalized.endsWith("/cli.ts");
}

function resolvesToAllowedRelativeImport(filename: string, source: string) {
  if (!source.startsWith(".")) {
    return false;
  }
  const resolved = normalizePath(path.resolve(path.dirname(filename), source));
  return resolved.endsWith("/cli.ts") || resolved.endsWith(stripAnsiPath);
}

const graphileCliImportsRule: Rule.RuleModule = {
  meta: {
    type: "problem",
    schema: [],
  },
  create(context) {
    const filename = context.filename;
    if (!isGraphileCliFile(filename)) {
      return {};
    }

    return {
      ImportDeclaration(rawNode) {
        const node = rawNode as TSESTree.ImportDeclaration;
        if (node.importKind === "type") {
          return;
        }
        const source = node.source.value;
        if (typeof source !== "string") {
          context.report({
            node,
            message:
              "Static imports in `utils/graphile/src/**/cli.ts` must use a string module specifier.",
          });
          return;
        }
        const allowed =
          source === "graphile-config" ||
          source.startsWith("graphile-config/") ||
          source === "chalk" ||
          source === "yargs" ||
          source === "yargs/helpers" ||
          builtinModuleNames.has(source) ||
          resolvesToAllowedRelativeImport(filename, source);
        if (!allowed) {
          context.report({
            node,
            message:
              "Static import '{{ source }}' is not allowed in `utils/graphile/src/**/cli.ts` because it might require software to be installed even when this command isn't invoked; use `await import(...)` inside `run()` instead.",
            data: {
              source,
            },
          });
        }
      },
    };
  },
};

// Most package tests exercise built files. These packages test source directly.
const sourceTestPackages = new Set([
  "grafast/grafserv",
  "utils/jest-serializer-graphql-schema",
  "utils/lds",
  "utils/lru",
  "utils/pg-sql2",
]);

const testImportsRule: Rule.RuleModule = {
  meta: {
    type: "problem",
    schema: [],
  },
  create(context) {
    const relative = normalizePath(path.relative(__dirname, context.filename));
    const match = /^([^/]+\/[^/]+)\/__tests__\//.exec(relative);
    if (!match) {
      return {};
    }
    const packagePath = match[1];
    const expected = sourceTestPackages.has(packagePath) ? "src" : "dist";
    const forbidden = expected === "src" ? "dist" : "src";
    const forbiddenRoot = path.resolve(__dirname, packagePath, forbidden);
    return {
      "ImportDeclaration > Literal, ExportNamedDeclaration > Literal, ExportAllDeclaration > Literal, ImportExpression > Literal, TSImportType > TSLiteralType > Literal, CallExpression[callee.name='require'] > Literal"(
        node,
      ) {
        const source = (node as TSESTree.StringLiteral).value;
        if (typeof source !== "string" || !source.startsWith(".")) {
          return;
        }
        const resolved = path.resolve(path.dirname(context.filename), source);
        if (
          resolved === forbiddenRoot ||
          resolved.startsWith(forbiddenRoot + path.sep)
        ) {
          context.report({
            node,
            message:
              "Tests in '{{ packagePath }}' must import '{{ expected }}' files; do not mix source and built types.",
            data: { packagePath, expected },
          });
        }
      },
    };
  },
};

const workspaceExports = new Map<string, Set<string>>();
const packageJson = JSON.parse(await readFile("package.json", "utf8"));
const workspaces = packageJson.workspaces as string[];
const modulePackageJsons = workspaces.map((w) => w + "/package.json");
for await (const manifest of glob(modulePackageJsons)) {
  const pkg = JSON.parse(await readFile(manifest, "utf8"));
  if (pkg.name) {
    const subpaths = new Set<string>();
    if (pkg.exports && typeof pkg.exports === "object") {
      for (const [key, target] of Object.entries(pkg.exports)) {
        if (key.includes("*")) {
          throw new Error(
            `Wildcard exports are not supported: ${pkg.name}/${key}`,
          );
        }
        if (key.startsWith("./") && target != null) {
          subpaths.add(`${pkg.name}/${key.substring(2)}`);
        }
      }
    }
    workspaceExports.set(pkg.name, subpaths);
  }
}

const workspaceExportsRule: Rule.RuleModule = {
  meta: { type: "problem", schema: [] },
  create(context) {
    function check(node: JSSyntaxElement, sourceNode: ESTree.Literal) {
      const source = sourceNode.value;
      if (typeof source !== "string") return;
      if (source.startsWith(".") || source.startsWith("/")) {
        // Absolute/relative path, not module name, ignore
        return;
      }

      // `@foo/bar` vs `baz`
      const moduleName = source.startsWith("@")
        ? source.split("/").slice(0, 2).join("/")
        : source.split("/")[0];

      if (source === moduleName) {
        // Direct import of dependency
        return;
      }

      const subpaths = workspaceExports.get(moduleName);
      if (!subpaths) {
        // Not one of our modules
        return;
      } else if (!subpaths.has(source)) {
        context.report({
          node,
          message: "Workspace package subpath '{{source}}' is not exported.",
          data: { source },
        });
      }
    }
    return {
      ImportDeclaration(node) {
        check(node, node.source);
      },
      ExportNamedDeclaration(node) {
        if (node.source) check(node, node.source);
      },
      ExportAllDeclaration(node) {
        check(node, node.source);
      },
      ImportExpression(node) {
        if (node.source.type === "Literal") check(node, node.source);
      },
      CallExpression(node) {
        if (
          node.callee.type === "Identifier" &&
          node.callee.name === "require" &&
          node.arguments[0]?.type === "Literal"
        ) {
          check(node, node.arguments[0]);
        }
      },
    };
  },
};

const globalIgnoresFromFile = fs
  .readFileSync(path.resolve(__dirname, ".lintignore"), "utf8")
  .split("\n")
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith("#"))
  .map((line) => {
    let text = line;
    text = text.startsWith("/") ? text.substring(1) : `**/${text}`;
    text = text.endsWith("/") ? text + "**" : text;
    return text;
  });

const config: ConfigWithExtends = {
  linterOptions: {
    reportUnusedDisableDirectives: false,
  },
  languageOptions: {
    parser: babelParser,
    sourceType: "module",

    parserOptions: {
      ecmaFeatures: {
        jsx: true,
      },
    },

    globals: {
      jasmine: false,
      ...globals.jest,
      ...globals.node,
    },
  },

  settings: {
    react: {
      version: "detect",
    },
    "import/resolver": {
      node: true,
      typescript: true,
    },
  },

  plugins: {
    crystal: {
      rules: {
        "graphile-cli-imports": graphileCliImportsRule,
        "test-imports": testImportsRule,
        "workspace-exports": workspaceExportsRule,
      },
    },
    jest,
    "@graphql-eslint": graphql as Plugin,
    tsdoc,
    "simple-import-sort": simpleImportSort,
    react,
    "react-hooks": reactHooks,
  },

  rules: {
    "@typescript-eslint/ban-ts-comment": "off",
    "@typescript-eslint/ban-ts-ignore": "off",
    "@typescript-eslint/camelcase": "off",
    "@typescript-eslint/no-empty-function": "off",
    "@typescript-eslint/no-empty-interface": "off",
    // We need this for our `GraphileEngine` namespace
    "@typescript-eslint/no-namespace": "off",
    "@typescript-eslint/no-use-before-define": "off",
    "@typescript-eslint/no-var-requires": "off",
    // This needs full type-checking now (apparently?)
    "@typescript-eslint/consistent-type-imports": "off",
    "no-confusing-arrow": 0,
    "no-else-return": 0,
    "no-underscore-dangle": 0,
    "no-restricted-syntax": 0,
    "no-await-in-loop": 0,
    "jest/no-focused-tests": 2,
    "jest/no-identical-title": 2,
    "tsdoc/syntax": 2,
    "@typescript-eslint/no-empty-object-type": [
      "error",
      { allowInterfaces: "always" },
    ],

    // Rules that we should enable:
    "@typescript-eslint/no-inferrable-types": "warn",
    "no-inner-declarations": "warn",

    // Rules we've disabled for now because they're so noisy (but we should really address)
    "@typescript-eslint/no-explicit-any": "off",
    "@typescript-eslint/no-non-null-assertion": "off",
    "@typescript-eslint/no-unused-vars": [
      "error",
      {
        argsIgnorePattern: "^_",
        varsIgnorePattern: "^_",
        caughtErrors: "none",
        args: "after-used",
        ignoreRestSiblings: true,
      },
    ],

    /*
     * simple-import-sort seems to be the most stable import sorting currently,
     * disable others
     */
    "simple-import-sort/imports": "error",
    "simple-import-sort/exports": "error",
    "sort-imports": "off",
    "import/order": "off",

    "import/extensions": [
      "error",
      "always",
      {
        ignorePackages: true,
        checkTypeImports: true,
        pathGroupOverrides: [
          {
            pattern: "{grafserv,graphile-build-pg,postgraphile,pgl,ruru}/**",
            action: "ignore",
          },
        ],
      },
    ],
    "import/no-deprecated": "warn",

    // Apply has been more optimised than spread, use whatever feels right.
    "prefer-spread": "off",

    // note you must disable the base rule as it can report incorrect errors
    "no-duplicate-imports": "off",
    "import/no-duplicates": "error",
    "crystal/workspace-exports": "error",
  },
};

/**
 * This object only exists to make our new eslint.config.js look more like the
 * old .eslintrc.js
 */
const oldConfig: { overrides: ReadonlyArray<ConfigWithExtends> } = {
  overrides: [
    // Rules for core plugins
    {
      files: [
        "graphile-build/graphile-build/src/plugins/**/*.ts",
        "graphile-build/graphile-build-pg/src/**/*.ts",
      ],
      rules: {
        "no-restricted-syntax": [
          "error",
          {
            selector:
              "ImportDeclaration[importKind!='type'][source.value='graphql']",
            message:
              "Please refer to `build.graphql` instead, or use `import type` for type-only imports. (This helps us to avoid multiple `graphql` modules in the `node_modules` tree from causing issues for users.)",
          },
        ],
      },
    },

    // Rules for non-core plugins
    {
      files: ["graphile-build/graphile-utils/src/**/*.ts"],
      rules: {
        "no-restricted-syntax": [
          "error",
          {
            selector:
              "ImportDeclaration[importKind!='type'][source.value='graphql']",
            message:
              "Please refer to `build.graphql` instead, or use `import type` for type-only imports. (This helps us to avoid multiple `graphql` modules in the `node_modules` tree from causing issues for users.)",
          },
          {
            selector:
              "ImportDeclaration[importKind!='type'][source.value='grafast']",
            message:
              "Please refer to `build.grafast` instead, or use `import type` for type-only imports. (This helps us to avoid multiple `grafast` modules in the `node_modules` tree from causing issues for users.)",
          },
        ],
      },
    },

    // Rules for interfaces.ts files
    {
      files: ["**/interfaces.ts"],
      rules: {
        "no-restricted-syntax": [
          "error",
          {
            selector: "TSModuleDeclaration[kind='global']",
            message:
              "No `declare global` allowed in `interface.ts` files since these type-only files may not be imported by dependents, recommend adding to `index.ts` instead.",
          },
        ],
      },
    },

    // Rules for TypeScript only
    {
      files: ["**/*.ts", "**/*.tsx", "**/*.mts", "**/*.mtsx"],

      languageOptions: {
        parser: tsParser,
      },

      rules: {
        "no-dupe-class-members": "off",
        "no-undef": "off",
      },
    },

    // Rules for JavaScript only
    {
      files: ["**/*.js", "**/*.jsx", "**/*.mjs", "**/*.cjs"],
      rules: {
        "tsdoc/syntax": "off",
        "import/extensions": "off",
        "@typescript-eslint/no-require-imports": "off",
      },
    },

    // Stricter rules for source code
    {
      files: ["*/*/src/**/*.ts", "*/*/src/**/*.tsx"],
      ignores: ["*/*/src/examples/**", "*/website/src/**"],
      languageOptions: {
        parser: tsParser,
        parserOptions: {
          project: true,
        },
      },
      rules: {
        "@typescript-eslint/consistent-type-imports": [
          "error",
          { disallowTypeAnnotations: false },
        ],
        "@typescript-eslint/consistent-type-exports": "error",
        "@typescript-eslint/no-floating-promises": "error",
        // Allow common checks like `if (items.length)`. Report ambiguous
        // truthiness for nullable strings/numbers, unknown values, and `any`.
        "@typescript-eslint/strict-boolean-expressions": [
          "warn",
          { allowNullableBoolean: true },
        ],
      },
    },

    {
      files: ["grafast/grafast/src/engine/OperationPlan.ts"],
      rules: {
        "@typescript-eslint/strict-boolean-expressions": [
          "error",
          {
            allowNumber: false,
            allowString: false,
            allowNullableBoolean: false,
          },
        ],
      },
    },

    // Rules for tests only
    {
      files: ["**/__tests__/**/*.{ts,tsx,mts,js,mjs,cjs}"],
      rules: {
        "crystal/test-imports": "error",

        // Disable these to enable faster test writing
        "prefer-const": "off",
        "@typescript-eslint/no-explicit-any": "off",
        "@typescript-eslint/no-unused-expressions": "off",
        "@typescript-eslint/no-unused-vars": [
          "error",
          {
            args: "none",
            caughtErrors: "none",
            varsIgnorePattern: "^_",
            ignoreRestSiblings: true,
          },
        ],
        "@typescript-eslint/explicit-function-return-type": "off",

        // We don't normally care about race conditions in tests
        "require-atomic-updates": "off",
      },
    },

    // React rules
    {
      files: [
        "grafast/ruru/src/**/*.ts",
        "grafast/ruru/src/**/*.tsx",
        "grafast/ruru-components/src/**/*.ts",
        "grafast/ruru-components/src/**/*.tsx",
        "**/website/src/**",
      ],
      rules: {
        ...react.configs.recommended.rules,
        ...reactHooks.configs.recommended.rules,
        "react-hooks/rules-of-hooks": "error",
        "react-hooks/exhaustive-deps": [
          "warn",
          {
            enableDangerousAutofixThisMayCauseInfiniteLoops: true,
          },
        ],

        // Stuff I don't care about
        "react/react-in-jsx-scope": "off",
        "react/prop-types": "off",
      },
    },

    {
      files: [
        "**/vendor/**/__tests__/**/*.ts",
        "**/vendor/**/__tests__/**/*.tsx",
        "**/vendor/**/__testUtils__/**/*.ts",
        "**/vendor/**/__testUtils__/**/*.tsx",
        "**/website/examples/**",
        "**/website/**/*.example.*",
        "grafast/grafast/__tests__/**",
        "grafast/grafserv/__tests__/**",
        "grafast/grafserv/examples/**",
        "grafast/dataplan-pg/examples/**",
        "graphile-build/graphile-utils/__tests__/**",
      ],
      rules: {
        "graphile-export/exhaustive-deps": 0,
        "graphile-export/export-methods": 0,
        "graphile-export/export-plans": 0,
        "graphile-export/export-instances": 0,
        "graphile-export/export-subclasses": 0,
        "graphile-export/no-nested": 0,
      },
    },

    {
      files: ["**/website/**"],
      rules: {
        "import/no-unresolved": "off",
        "simple-import-sort/imports": "off",
      },
    },

    {
      files: ["utils/graphile/src/**/cli.ts"],
      rules: {
        "crystal/graphile-cli-imports": "error",
      },
    },

    // Don't use Node.js builtins
    {
      files: ["grafast/grafast/src/**", "utils/graphile-config/src/**"],
      ignores: ["utils/graphile-config/src/loadConfig.ts"],
      rules: {
        "@typescript-eslint/no-restricted-imports": [
          "error",
          {
            paths: [
              "assert",
              "buffer",
              "child_process",
              "cluster",
              "crypto",
              "dgram",
              "dns",
              "domain",
              "events",
              "freelist",
              "fs",
              "fs/promises",
              { name: "http", allowTypeImports: true },
              "https",
              "module",
              "net",
              "os",
              "path",
              "punycode",
              "querystring",
              "readline",
              "repl",
              "smalloc",
              "stream",
              "string_decoder",
              "sys",
              "timers",
              "tls",
              "tracing",
              "tty",
              "url",
              "util",
              "vm",
              "zlib",
            ],
            patterns: ["node:*"],
          },
        ],
      },
    },
  ],
};

export default defineConfig([
  //"eslint:recommended",
  js.configs.recommended,
  // "plugin:@typescript-eslint/eslint-recommended",
  //"plugin:@typescript-eslint/recommended",
  tseslint.configs.recommended,
  //'plugin:@typescript-eslint/recommended-requiring-type-checking',
  // ...tseslint.configs.recommendedTypeChecked, // requires parserOptions.project
  // "plugin:import/errors",
  importPlugin.flatConfigs.errors,
  // "plugin:import/typescript",
  { rules: importPlugin.flatConfigs.typescript.rules },
  // "plugin:graphile-export/recommended",
  graphileExport.configs.recommended,
  //"prettier",
  prettier, // not a plugin, just a config object
  config,
  ...oldConfig.overrides,
  globalIgnores(globalIgnoresFromFile),
]);
