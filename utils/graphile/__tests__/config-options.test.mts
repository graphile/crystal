import assert from "node:assert/strict";
import { test } from "node:test";
import type { InspectOptions } from "node:util";
import { stripVTControlCharacters } from "node:util";

import type { GlobOptions } from "glob";
import type mock from "mock-fs";

import { main } from "../dist/commands/config/options/main.js";

interface RetryOptions {
  /**
   * How long to wait before retrying.
   *
   * @defaultValue `1000`
   */
  delayMs?: number;
  /** @defaultValue `3` */
  attempts?: number;
  /**
   * Private retry setting.
   * @internal
   */
  retryState?: number;
  /**
   * @experimental Try this with a small queue.
   *
   * Check the retry rate.
   * - Start with one worker.
   * - Increase concurrency gradually.
   */
  jitter?: boolean;
  fallback?: RetryOptions;
  backoff?: {
    /** Multiply the delay after each retry. */
    factor?: number;
  };
}

declare class Logger {
  /** Internal state. */
  enabled: boolean;
}

declare global {
  namespace GraphileConfig {
    interface Preset {
      /** @internal */
      privateScope?: { retries?: RetryOptions };
      example?: {
        /** Number of concurrent tasks. */
        concurrency?: number;
        /** @internal */
        privateOption?: RetryOptions;
        publicDelay?: RetryOptions["retryState"];
        picked?: Pick<RetryOptions, "attempts" | "retryState"> & {
          /** Only retry locally. */
          local?: boolean;
        };
        recursive?: RetryOptions;
        combined?: {
          /** Maximum number of attempts. */
          attempts?: number;
        } & {
          /** Only retry locally. */
          local?: boolean;
        };
        alternate?:
          | {
              /** First variant. */
              a: number;
            }
          | {
              /** Second variant. */
              b: number;
            };
        optional?:
          | boolean
          | string
          | null
          | {
              /** @internal */
              secret?: string;
              /** Enable retries. */
              enabled?: boolean;
              retry?: false | RetryOptions;
            };
        tasks?: {
          /** @internal */
          privateTaskId: number;
          title: string;
        }[];
        inspect?: InspectOptions;
        pattern?: RegExp;
        files?: GlobOptions;
        mock?: Parameters<typeof mock>[1];
        /** @experimental */
        batching?: boolean;
        /** @advanced */
        tuning?: boolean;
        /** @deprecated Use batching instead. */
        batch?: boolean;
        partial?: Partial<RetryOptions>;
        variant?: RetryOptions | (RetryOptions & { local: true });
        /** Options for the queue. */
        queue?: {
          /** Retry failed tasks. */
          retry?: RetryOptions;
          /** @internal */
          privateContainer?: RetryOptions;
          secondary?: RetryOptions;
          /** Special keys are omitted. */
          "max-attempts"?: number;
          "3tries"?: RetryOptions;
          404?: RetryOptions;
          history?: RetryOptions[];
          callback?: {
            (): void;
            /** Internal state. */
            enabled: boolean;
          };
          logger?: Logger;
        };
      };
    }
  }
}

test("config options documents nested settings under their full paths", () => {
  const markdown = stripVTControlCharacters(
    main({ filename: import.meta.filename, scope: "example" }),
  );
  assert.ok(
    markdown.includes(
      "### example.concurrency\n\nType: `number | undefined`\n\nNumber of concurrent tasks.",
    ),
  );
  assert.match(
    markdown,
    /### example\.queue\n\nType: \n```ts\n\{\n {2}retry\?: RetryOptions;/,
  );
  assert.match(
    markdown,
    /Options for the queue\.\n\n#### example\.queue\.retry\n/,
  );
  assert.ok(
    markdown.includes(
      "##### example.queue.retry.delayMs\n\nType: `number | undefined`  \nDefault value: `1000`\n\nHow long to wait before retrying.",
    ),
  );
  assert.match(
    markdown,
    /^##### example\.queue\.retry\.attempts\n\nType: .*\nDefault value: `3`$/m,
  );
  assert.match(markdown, /^#### example\.queue\.secondary\.delayMs$/m);
  assert.match(markdown, /^### example\.inspect$/m);
  assert.match(markdown, /^### example\.pattern$/m);
  assert.match(markdown, /^#### example\.files\.absolute$/m);
  assert.match(
    markdown,
    /^#### example\.files\.signal\n\nType: `AbortSignal \| undefined`\n\nAn AbortSignal/m,
  );
  assert.doesNotMatch(
    markdown,
    /^#+ example\.(inspect|pattern|files\.signal)\./m,
  );
  assert.match(markdown, /^#### example\.mock\.createCwd$/m);
  const warning =
    "> [!CAUTION]\n> **Experimental**\n>\n> Still in development, behaviour may not be complete, may be buggy, and may be changed or removed in any release.";
  assert.ok(markdown.includes("### example.batching\n\n" + warning));
  assert.ok(
    markdown.includes(
      `##### example.queue.retry.jitter

> [!CAUTION]
> **Experimental**
>
> Try this with a small queue.
>
> Check the retry rate.
> - Start with one worker.
> - Increase concurrency gradually.

Type:`,
    ),
  );
  assert.ok(markdown.includes("> [!WARNING]\n> **Advanced**\n\nType:"));
  assert.ok(
    markdown.includes(
      "> [!WARNING]\n> **Deprecated**\n>\n> Use batching instead.\n\nType:",
    ),
  );
  assert.doesNotMatch(markdown, /^:::/m);
  assert.match(markdown, /^#### example\.combined\.local$/m);
  assert.match(markdown, /^#### example\.combined\.attempts$/m);
  assert.doesNotMatch(
    markdown,
    /^#+ example\.(partial|variant|alternate|picked)\./m,
  );
  assert.match(
    markdown,
    /^#### example\.optional\.enabled\n\nType: `boolean \| undefined`\n\nEnable retries\./m,
  );
  assert.match(
    markdown,
    /^#### example\.optional\.retry\.delayMs\n\nType: `number \| undefined` {2}\nDefault value: `1000`/m,
  );
  assert.doesNotMatch(
    markdown,
    /^#+ example\.queue\.(max-attempts|3tries|404)/m,
  );
  assert.doesNotMatch(
    markdown,
    /^#+ .+\.(fallback|history|callback|logger)\b/m,
  );
  assert.doesNotMatch(markdown, /example\.queue\.retry\.backoff\.factor/);
});

test("Docusaurus warnings use the experimental tag text when supplied", () => {
  const markdown = stripVTControlCharacters(
    main({
      filename: import.meta.filename,
      scope: "example",
      skipModules: ["mock-fs", "glob"],
      mode: "docusaurus",
    }),
  );
  assert.match(
    markdown,
    /### example\.batching\n\n:::danger Experimental\n\nStill in development,/,
  );
  assert.ok(
    markdown.includes(
      `##### example.queue.retry.jitter

:::danger Experimental

Try this with a small queue.

Check the retry rate.
- Start with one worker.
- Increase concurrency gradually.

:::

Type:`,
    ),
  );
  assert.ok(markdown.includes(":::warning Advanced\n\n:::\n\nType:"));
  assert.ok(
    markdown.includes(
      ":::warning Deprecated\n\nUse batching instead.\n\n:::\n\nType:",
    ),
  );
});

test("skip-module handles @types packages and unnamed build manifests", () => {
  const markdown = stripVTControlCharacters(
    main({
      filename: import.meta.filename,
      scope: "example",
      // glob ships a package.json containing only "type" under dist/esm.
      skipModules: ["mock-fs", "glob"],
    }),
  );
  assert.match(markdown, /^### example\.mock$/m);
  assert.match(markdown, /^### example\.files$/m);
  assert.doesNotMatch(markdown, /^#+ example\.(mock|files|inspect)\./m);
  assert.match(markdown, /^##### example\.queue\.retry\.delayMs$/m);
});

test("config options keeps internal fields in signatures without giving them headings", () => {
  const markdown = stripVTControlCharacters(
    main({ filename: import.meta.filename, skipModules: ["mock-fs", "glob"] }),
  );
  assert.match(markdown, /^##### example\.queue\.retry\.delayMs$/m);
  assert.match(
    markdown,
    /^### example\.publicDelay\n\nType: `number \| undefined`/m,
  );
  assert.match(
    markdown,
    /Pick<RetryOptions, "attempts" \| "retryState"> & \{\n {2}local\?: boolean;/,
  );
  assert.doesNotMatch(
    markdown,
    /^#+ (?:.*\.)?(privateScope|privateOption|privateContainer|privateTaskId|retryState|secret)\b/m,
  );
  assert.doesNotMatch(markdown, /Private retry setting/);
  assert.match(
    markdown,
    /\/\*\* @internal \*\/ privateOption\?: RetryOptions;/,
  );
  assert.match(markdown, /\/\*\* @internal \*\/ privateTaskId: number;/);
  assert.match(
    markdown,
    /\/\*\* @internal \*\/ privateContainer\?: RetryOptions;/,
  );
  assert.match(markdown, /\/\*\* @internal \*\/ secret\?: string;/);
  assert.match(markdown, /title: string;/);
});
