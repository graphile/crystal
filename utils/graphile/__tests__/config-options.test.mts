import assert from "node:assert/strict";
import { test } from "node:test";
import type { InspectOptions } from "node:util";
import { stripVTControlCharacters } from "node:util";

import type { GlobOptions } from "glob";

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
        picked?: Pick<RetryOptions, "attempts" | "retryState">;
        tasks?: {
          /** @internal */
          privateTaskId: number;
          title: string;
        }[];
        inspect?: InspectOptions;
        files?: GlobOptions;
        /** @experimental */
        batching?: boolean;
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
  assert.match(markdown, /^#### example\.inspect\.depth$/m);
  assert.match(markdown, /^#### example\.files\.absolute$/m);
  const warning =
    "**Experimental**: still in development, behavior may not be complete, may be buggy, and may be changed or removed in any release.";
  assert.ok(markdown.includes("### example.batching\n\n" + warning));
  assert.ok(
    markdown.includes(
      "##### example.queue.retry.jitter\n\n" +
        warning +
        "\n\nTry this with a small queue.",
    ),
  );
  assert.doesNotMatch(markdown, /^#+ example\.(partial|variant)\./m);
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

test("skip-module handles @types packages and unnamed build manifests", () => {
  const markdown = stripVTControlCharacters(
    main({
      filename: import.meta.filename,
      scope: "example",
      // glob ships a package.json containing only "type" under dist/esm.
      skipModules: ["node", "glob"],
    }),
  );
  assert.match(markdown, /^### example\.inspect$/m);
  assert.match(markdown, /^### example\.files$/m);
  assert.doesNotMatch(markdown, /^#+ example\.(inspect|files)\./m);
  assert.match(markdown, /^##### example\.queue\.retry\.delayMs$/m);
});

test("config options omits internal properties from signatures and sections", () => {
  const markdown = stripVTControlCharacters(
    main({ filename: import.meta.filename, skipModules: ["node", "glob"] }),
  );
  assert.match(markdown, /^##### example\.queue\.retry\.delayMs$/m);
  assert.match(
    markdown,
    /^### example\.publicDelay\n\nType: `number \| undefined`/m,
  );
  assert.match(
    markdown,
    /^### example\.picked\n\nType: `Pick<RetryOptions, "attempts">/m,
  );
  assert.doesNotMatch(
    markdown,
    /privateScope|privateOption|privateContainer|privateTaskId|retryState|Private retry setting/,
  );
  assert.match(markdown, /title: string;/);
});
