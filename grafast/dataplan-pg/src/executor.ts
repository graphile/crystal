import chalk from "chalk";
import debugFactory from "debug";
import type {
  ExecutableStep,
  ExecutionEventEmitter,
  GrafastValuesList,
  PromiseOrDirect,
  Step,
} from "grafast";
import {
  asyncIteratorWithCleanup,
  exportAs,
  inspect,
  isAsyncIterable,
  isDev,
  noop,
  promiseWithResolve,
} from "grafast";
import type { SQLRawValue } from "pg-sql2";

import { formatSQLForDebugging } from "./formatSQLForDebugging.ts";
import {
  pgQueryError,
  type SharedPgClient,
  type SharedPgClientAdaptor,
  type SharedPgClientOptions,
  withSharedPgClient,
} from "./sharedClient.ts";

const DEFAULT_MAX_CLIENT_QUEUES = 3;

const LOOK_DOWN = "👇".repeat(30);
const LOOK_UP = "👆".repeat(30);

const $$FINISHED: unique symbol = Symbol("finished");

let warnedExecuteWithCache = false;

class Wrapped<T extends Error | typeof $$FINISHED = Error | typeof $$FINISHED> {
  public originalValue: T;

  constructor(originalValue: T) {
    this.originalValue = originalValue;
  }
}

let cursorCount = 0;

const debug = debugFactory("@dataplan/pg:PgExecutor");
const debugVerbose = debug.extend("verbose");
const debugExplain = debug.extend("explain");

type PublishFunction = (
  text: string,
  name: string | undefined,
  explain: string | undefined,
) => void;

type ExecuteFunction = <TData>(
  text: string,
  values: ReadonlyArray<SQLRawValue>,
) => Promise<PgClientResult<TData>>;

export interface PgClientQuery {
  /** The query string */
  text: string;
  /** The values to put in the placeholders */
  values?: Array<any>;
  /** An optimisation, to avoid you having to decode attribute names */
  arrayMode?: boolean;
  /** For prepared statements */
  name?: string;
}

export type PgRaiseSeverity = "DEBUG" | "LOG" | "INFO" | "NOTICE" | "WARNING";

/**
 * Shape mirrors Postgres diagnostics fields so different clients can map in.
 *
 * @see {@link https://www.postgresql.org/docs/current/protocol-error-fields.html}
 */
export interface PgNotice {
  severity: PgRaiseSeverity; // e.g. 'NOTICE'
  message: string; // primary message
  code?: string; // SQLSTATE, e.g. '00000'
  detail?: string;
  hint?: string;
  position?: number; // 1-based character position
  internalPosition?: number;
  internalQuery?: string;
  where?: string; // context
  schema?: string;
  table?: string;
  column?: string;
  dataType?: string;
  constraint?: string;
  file?: string; // server source file
  line?: number; // server source line
  routine?: string; // server source function
}

export interface PgClientResult<TData> {
  /**
   * For `SELECT` or `INSERT/UPDATE/DELETE ... RETURNING` this will be the list
   * of rows returned.
   */
  rows: readonly TData[];

  /**
   * For `INSERT/UPDATE/DELETE` without `RETURNING`, this will be the number of
   * rows created/updated/deleted.
   */
  rowCount: number | null;

  /**
   * Any non-exception server messages (e.g. RAISE NOTICE/INFO/WARNING).
   * Empty if none were raised.
   */
  notices?: readonly PgNotice[];
}

/**
 * This is a generic interface that your Postgres client must honor; have a
 * look at adaptors/pg.ts for an example of a compliant implementation that
 * uses the `pg` module, but you should be able to write an adaptor for many
 * different Postgres drivers.
 */
export interface PgClient {
  query<TData>(opts: PgClientQuery): Promise<PgClientResult<TData>>;
  /** Pass `savepoint: false` to join an ambient transaction without a rollback boundary. */
  withTransaction<T>(
    callback: (client: this) => Promise<T>,
    options?: { savepoint?: boolean },
  ): Promise<T>;
}

export interface WithPgClientOptions {
  /** Omit for an ordinary, dedicated checkout. */
  purpose?: "listen" | "shared" | "dedicated";
  /** Called on a held shared checkout when its adaptor needs a slot.
   * Return true if the callback has started releasing this checkout. */
  onFull?: () => boolean | void;
  /** Cancels client acquisition until the callback starts. */
  signal?: AbortSignal;
}

export interface WithPgClient<
  TPgClient extends PgClient = GraphileConfig.DataplanPgClient,
> {
  <T>(
    pgSettings: Record<string, string | undefined> | null,
    callback: (client: TPgClient) => T | Promise<T>,
    /** Wrappers should forward these options to the underlying provider. */
    options?: WithPgClientOptions,
  ): Promise<T>;

  release?(): PromiseOrDirect<void>;
}

/**
 * The identity of this object scopes in-flight client queues and separates
 * cached reads within a Gra*fast* batching scope.
 */
export type PgExecutorContext<
  TSettings = any,
  TPgClient extends PgClient = GraphileConfig.DataplanPgClient,
  TAdaptor extends object = object,
> = {
  pgSettings: TSettings;
  withPgClient: WithPgClient<TPgClient>;
  sharedClientOptions?: SharedPgClientOptions;
  adaptor?: TAdaptor & SharedPgClientAdaptor<TPgClient>;
};

/** @deprecated Please use `Step<PgExecutorContext<TSettings>>` instead */
export type PgExecutorContextPlans<
  TSettings = any,
  TPgClient extends PgClient = GraphileConfig.DataplanPgClient,
> = {
  pgSettings: ExecutableStep<TSettings>;
  withPgClient: ExecutableStep<WithPgClient<TPgClient>>;
};

export type PgExecutorInput<TInput> = {
  /** The context is how we'd handle different connections with different claims */
  context: PgExecutorContext;
  queryValues: ReadonlyArray<TInput>;
};

export type PgExecutorOptions = {
  text: string;
  rawSqlValues: Array<SQLRawValue>;
  identifierIndex?: number | null;
  name?: string;
  /**
   * Execution requests that share the same affinity hint that they should be
   * executed on the same connection.
   */
  affinity?: symbol;
  eventEmitter: ExecutionEventEmitter | undefined;
  useTransaction?: boolean;
};

export type PgExecutorMutationOptions = {
  context: PgExecutorContext;
  /** @defaultValue `true` */
  useTransaction?: boolean;
};
type DeprecatedPgExecutorMutationOptions = PgExecutorMutationOptions & {
  /** @deprecated Pass a callback instead. */
  text: string;
  /** @deprecated Pass a callback instead. */
  values: ReadonlyArray<SQLRawValue>;
};

export type PgExecutorSubscribeOptions = {
  context: PgExecutorContext;
  topic: string;
};

/**
 * Represents a PostgreSQL database connection, can be used for issuing queries
 * to the database. Used by PgResource but also directly by things like
 * PgSimpleFunctionCallStep. Was once PgDataSource itself. Multiple PgExecutors
 * can exist in the same schema. PgExecutor is also responsible for things like
 * query scheduling.
 */
export class PgExecutor<const TName extends string = string, TSettings = any> {
  public name: TName;
  private contextCallback: () => Step<PgExecutorContext<TSettings>>;
  private maxClientQueues: number;

  constructor(options: {
    name: TName;
    context: () => Step<PgExecutorContext<TSettings>>;
    maxClientQueues?: number;
  }) {
    const {
      name,
      context,
      maxClientQueues = DEFAULT_MAX_CLIENT_QUEUES,
    } = options;
    this.name = name;
    this.contextCallback = context;
    this.maxClientQueues = maxClientQueues;
  }

  public toString(): string {
    return chalk.bold.blue(`PgExecutor(${this.name})`);
  }

  // public context(): ExecutableStep
  public context(): Step<PgExecutorContext<TSettings>> {
    return this.contextCallback();
  }

  /** @internal */
  public async _executeWithClient<TData>(
    client: SharedPgClient,
    text: string,
    values: ReadonlyArray<SQLRawValue>,
    name: string | undefined,
    publish: PublishFunction | undefined,
    isMutation: boolean,
  ): Promise<PgClientResult<TData>> {
    let queryResult: PgClientResult<TData> | null = null,
      error: any = null;
    const start = process.hrtime.bigint();
    try {
      queryResult = await client.query({
        text,
        values: values as SQLRawValue[],
        arrayMode: true,
        name,
      });
    } catch (e) {
      error = pgQueryError(e);
    }
    const end = process.hrtime.bigint();
    // TODO: this should be based on the headers of the incoming request
    const shouldExplain = debugExplain.enabled;
    const explainAnalyzeSafe =
      shouldExplain && !isMutation && /^\s*select/i.test(text);
    let explain: string | undefined = undefined;
    if (shouldExplain && error == null) {
      const explainResult = await client.query<{ 0: string }>({
        text: `EXPLAIN (${
          explainAnalyzeSafe ? "ANALYZE, " : ""
        }COSTS, VERBOSE, BUFFERS, SETTINGS) ${text}`,
        values: values as SQLRawValue[],
        arrayMode: true,
      });
      const firstResult = explainResult.rows[0];
      const key = firstResult ? (Object.keys(firstResult)[0] as "0") : "0";
      explain =
        explainResult.rows.length === 1 &&
        typeof firstResult[key] === "object" &&
        firstResult[key] !== null
          ? // Support for 'FORMAT JSON'
            JSON.stringify(firstResult[key], null, 2)
          : explainResult.rows.map((r) => r[key]).join("\n");
    }
    if (debug.enabled || debugVerbose.enabled || debugExplain.enabled) {
      const duration = (Number((end - start) / 10000n) / 100).toFixed(2) + "ms";
      const rows = queryResult?.rows;
      const notices = queryResult?.notices;
      const rowResults =
        rows && rows.length > 10
          ? "[\n  " +
            rows
              .slice(0, 3)
              .map((row) =>
                inspect(row, { colors: true, depth: 5 }).replace(/\n/g, "\n  "),
              )
              .join(",\n  ") +
            ",\n\n  ...\n\n  " +
            rows
              .slice(rows.length - 3)
              .map((row) =>
                inspect(row, { colors: true, depth: 5 }).replace(/\n/g, "\n  "),
              )
              .join("\n  ") +
            "\n]"
          : inspect(queryResult?.rows, { colors: true, depth: 6 });
      (debugExplain.enabled
        ? debugExplain
        : debug.enabled
          ? debug
          : debugVerbose)(
        `\


%s
# SQL QUERY:
%s

# PLACEHOLDERS:
%o

${
  error != null
    ? `\
# ERROR:
%o%s`
    : `\
# RESULT:
%s

# NOTICES:
%s`
}

# DURATION
${duration}

# EXPLAIN
%s

%s

`,
        LOOK_DOWN,
        formatSQLForDebugging(text, error),
        values,
        error ?? rowResults,
        error != null
          ? ""
          : notices?.length
            ? notices
                .map((n) =>
                  `${n.severity}${n.code ? `[${n.code}]` : ""}: ${n.message}`.replace(
                    /\n/g,
                    "\n  ",
                  ),
                )
                .join("\n- ")
            : `-none-`,
        explain ??
          (shouldExplain
            ? `(Explain disabled ${
                error != null ? "due to error" : "due to unknown reason"
              })`
            : `(Use 'DEBUG="@dataplan/pg:PgExecutor:explain"' to enable explain)`),
        LOOK_UP,
      );
    }
    if (publish !== undefined) {
      publish(text, name, explain);
    }
    if (error != null) {
      throw error;
    }
    if (!queryResult) {
      // Appease TypeScript
      throw new Error("No query result and no error? Impossible.");
    }
    return queryResult;
  }

  private async _execute<TData>(
    context: PgExecutorContext,
    text: string,
    values: ReadonlyArray<SQLRawValue>,
    name: string | undefined,
    publish: PublishFunction | undefined,
  ) {
    // PERF: we could probably make this more efficient by grouping the
    // deferreds further, DataLoader-style, and running one SQL query for
    // everything.
    return await context.withPgClient(
      context.pgSettings,
      (client) =>
        this._executeWithClient<TData>(
          client,
          text,
          values,
          name,
          publish,
          false,
        ),
      { purpose: "dedicated" },
    );
  }

  private _executeQueued<TData>(
    context: PgExecutorContext,
    text: string,
    values: ReadonlyArray<SQLRawValue>,
    name: string | undefined,
    publish: PublishFunction | undefined,
    affinity: symbol | undefined,
  ): Promise<PgClientResult<TData>> {
    return withSharedPgClient(
      context,
      (client) =>
        this._executeWithClient<TData>(
          client,
          text,
          values,
          name,
          publish,
          false,
        ),
      {
        maxClientQueues: this.maxClientQueues,
        name,
        affinity,
        signature: text,
      },
    );
  }

  /** @deprecated Use executeShared. Use ExecutionDetails.batch to cache results. */
  public executeWithCache<TInput = any, TOutput = any>(
    values: GrafastValuesList<PgExecutorInput<TInput>>,
    common: PgExecutorOptions,
  ): Promise<{ values: GrafastValuesList<ReadonlyArray<TOutput>> }> {
    if (!warnedExecuteWithCache) {
      warnedExecuteWithCache = true;
      console.warn(
        "PgExecutor.executeWithCache is deprecated and now forwards to executeShared. Use ExecutionDetails.batch for caching.",
      );
    }
    return this.executeShared<TInput, TOutput>(values, common);
  }

  /** Execute reads on a shared client. Results are uncached. */
  public executeShared<TInput = any, TOutput = any>(
    values: GrafastValuesList<PgExecutorInput<TInput>>,
    common: PgExecutorOptions,
  ): Promise<{ values: GrafastValuesList<ReadonlyArray<TOutput>> }> {
    return this.executeQueries<TInput, TOutput>(values, common, true);
  }

  /** @deprecated Use executeDedicated. */
  public executeWithoutCache<TInput = any, TOutput = any>(
    values: GrafastValuesList<PgExecutorInput<TInput>>,
    common: PgExecutorOptions,
  ): Promise<{ values: GrafastValuesList<ReadonlyArray<TOutput>> }> {
    return this.executeDedicated<TInput, TOutput>(values, common);
  }

  public executeDedicated<TInput = any, TOutput = any>(
    values: GrafastValuesList<PgExecutorInput<TInput>>,
    common: PgExecutorOptions,
  ) {
    return this.executeQueries<TInput, TOutput>(values, common, false);
  }

  private async executeQueries<TInput, TOutput>(
    values: GrafastValuesList<PgExecutorInput<TInput>>,
    common: PgExecutorOptions,
    shared: boolean,
  ): Promise<{ values: GrafastValuesList<ReadonlyArray<TOutput>> }> {
    const { rawSqlValues, identifierIndex, eventEmitter } = common;
    const publishExecute: PublishFunction | undefined = eventEmitter
      ? (text, name, explain) => {
          eventEmitter.emit("explainOperation", {
            operation: {
              type: "sql",
              title: `SQL query${name ? ` '${name.slice(0, 7)}...'` : ""}`,
              query: text,
              explain,
            },
          });
        }
      : undefined;

    const results: Array<ReadonlyArray<TOutput>> = [];
    const batches = (() => {
      if (common.useTransaction) {
        // If we're using a transaction, use a separate batch for each query.
        return values.map(
          ({ context, queryValues }, resultIndex) =>
            [context, [{ queryValues, resultIndex }]] as const,
        );
      } else {
        // Group by context
        const groupMap = new Map<
          PgExecutorContext,
          Array<{
            queryValues: readonly TInput[];
            resultIndex: number;
          }>
        >();
        for (
          let resultIndex = 0, l = values.length;
          resultIndex < l;
          resultIndex++
        ) {
          const { context, queryValues } = values[resultIndex];

          let entry = groupMap.get(context);
          if (!entry) {
            entry = [];
            groupMap.set(context, entry);
          }
          entry.push({ queryValues, resultIndex });
        }
        return groupMap.entries();
      }
    })();

    // One promise per context batch; results do not need per-key deferreds.
    const promises: Promise<void>[] = [];
    for (const [context, batch] of batches) {
      promises.push(
        (async () => {
          const { text, name } = common;
          const sqlValues =
            identifierIndex == null
              ? rawSqlValues
              : [
                  ...rawSqlValues,
                  JSON.stringify(batch.map(({ queryValues }) => queryValues)),
                ];
          const queryResult = common.useTransaction
            ? await this.executeMutation<PgClientResult<TOutput>>(
                {
                  context,
                  useTransaction: common.useTransaction,
                },
                (client) =>
                  this._executeWithClient(
                    client,
                    text,
                    sqlValues,
                    undefined,
                    undefined,
                    true,
                  ),
              )
            : shared
              ? await this._executeQueued<TOutput>(
                  context,
                  text,
                  sqlValues,
                  name,
                  publishExecute,
                  common.affinity,
                )
              : await this._execute<TOutput>(
                  context,
                  text,
                  sqlValues,
                  name,
                  publishExecute,
                );
          const { rows } = queryResult;
          if (identifierIndex == null) {
            for (const { resultIndex } of batch) {
              results[resultIndex] = rows;
            }
          } else {
            const groups: Array<TOutput[] | undefined> = [];
            for (const row of rows) {
              const index = (row as number[])[identifierIndex];
              const group = groups[index];
              if (group === undefined) {
                groups[index] = [row];
              } else {
                group.push(row);
              }
            }
            for (let i = 0, l = batch.length; i < l; i++) {
              results[batch[i].resultIndex] = groups[i] ?? [];
            }
          }
        })(),
      );
    }
    const settled = await Promise.allSettled(promises);
    for (const result of settled) {
      if (result.status === "rejected") {
        throw result.reason;
      }
    }
    return { values: results };
  }

  /**
   * Returns a list of streams (async iterables), one for each entry in
   * `values`, for the results from the cursor defined by running the query
   * `common.text` with the given variables.
   */
  public async executeStream<TInput = any, TOutput = any>(
    values: GrafastValuesList<PgExecutorInput<TInput>>,
    common: PgExecutorOptions,
  ): Promise<{
    streams: Array<AsyncIterable<TOutput> | PromiseLike<never>>;
  }> {
    const { text, rawSqlValues, identifierIndex } = common;

    const valuesCount = values.length;
    const streams: Array<AsyncIterable<TOutput> | Promise<never> | null> = [];

    // Group by context
    const groupMap = new Map<
      PgExecutorContext,
      Array<{
        queryValues: readonly any[];
        resultIndex: number;
      }>
    >();
    for (let resultIndex = 0, l = valuesCount; resultIndex < l; resultIndex++) {
      streams[resultIndex] = null;
      const { context, queryValues } = values[resultIndex];

      let entry = groupMap.get(context);
      if (!entry) {
        entry = [];
        groupMap.set(context, entry);
      }
      entry.push({ queryValues, resultIndex });
    }

    // For each context, run the relevant fetches
    const promises: Promise<void>[] = [];
    for (const [context, batch] of groupMap.entries()) {
      // ENHANCE: this is a mess, we should refactor and simplify it significantly
      const { resolve: resolveTx, promise: tx } = promiseWithResolve<void>();
      let txResolved = false;
      let cursorOpen = false;
      const promise = (async () => {
        const batchIndexesByIdentifiersJSON = new Map<string, number[]>();

        // Concurrent requests to the same queryValues should result in the same value/execution.
        const batchSize = batch.length;
        for (let batchIndex = 0; batchIndex < batchSize; batchIndex++) {
          const { queryValues } = batch[batchIndex];
          const identifiersJSON = JSON.stringify(queryValues); // Perf: Canonical? Manual for perf?
          const existing = batchIndexesByIdentifiersJSON.get(identifiersJSON);
          if (existing !== undefined) {
            existing.push(batchIndex);
            if (debugVerbose.enabled) {
              debugVerbose(
                "%s served %o again (%o)",
                this,
                identifiersJSON,
                existing,
              );
            }
            //results[resultIndex] = existingResult;
          } else {
            if (debugVerbose.enabled) {
              debugVerbose(
                "%s no entry for %o, allocating",
                this,
                identifiersJSON,
              );
            }
            batchIndexesByIdentifiersJSON.set(identifiersJSON, [batchIndex]);
          }
        }

        if (batchIndexesByIdentifiersJSON.size <= 0) {
          throw new Error(
            "GrafastInternalError<98699a62-cd44-4372-8e92-d730b116a51d>: empty batch doesn't make sense in this context.",
          );
        }

        const remaining = [...batchIndexesByIdentifiersJSON.keys()];
        const batchIndexesByValueIndex = [
          ...batchIndexesByIdentifiersJSON.values(),
        ];

        // PERF: batchIndexesByIdentifiersJSON = null;

        const sqlValues =
          identifierIndex == null
            ? rawSqlValues
            : [
                ...rawSqlValues,
                // Manual JSON-ing
                "[" + remaining.join(",") + "]",
              ];

        // Maximum PostgreSQL identifier length is typically 63 bytes.
        // Minus the `__cursor___` text, this leaves 52 characters for this
        // counter. JS's largest safe integer is 2^53-1 which is 16 digits
        // long - well under the 52 character limit. Assuming we used 1000
        // cursors per second every second, it would take us 285k years to
        // exhaust this. Because this is a cursor we control and know is
        // PostgreSQL safe we don't need to escape it.
        const cursorIdentifier = `__cursor_${cursorCount++}__`;

        const batchFetchSize = 100;

        const declareCursorSQL = `declare ${cursorIdentifier} insensitive no scroll cursor without hold for\n${text}`;
        const pullViaCursorSQL = `fetch forward ${batchFetchSize} from ${cursorIdentifier}`;
        const releaseCursorSQL = `close ${cursorIdentifier}`;

        let _deferredStreams = 0;
        let valuesPending = 0;

        const pending: Array<any[]> = batch.map(() => []);
        const waiting: Array<PromiseWithResolvers<any> | null> = batch.map(
          () => null,
        );
        let finished = false;

        // eslint-disable-next-line no-inner-declarations
        function getNext(batchIndex: number): PromiseLike<any> {
          if (pending[batchIndex].length > 0) {
            const value = pending[batchIndex].shift();
            valuesPending--;
            if (valuesPending < batchFetchSize && !fetching) {
              fetchNextBatch().then(null, handleFetchError);
            }
            if (value instanceof Wrapped) {
              return Promise.reject(value.originalValue);
            } else {
              return value;
            }
          } else {
            if (finished) {
              throw $$FINISHED;
            }
            _deferredStreams++;
            if (isDev && waiting[batchIndex]) {
              throw new Error(`Waiting on more than one record! Forbidden!`);
            }
            const deferred = Promise.withResolvers<any>();
            deferred.promise.catch(noop); // Guard against unhandledPromiseRejection
            waiting[batchIndex] = deferred;
            return deferred.promise;
          }
        }

        // eslint-disable-next-line no-inner-declarations
        function supplyValue(batchIndex: number, value: any | Wrapped): void {
          const deferred = waiting[batchIndex];
          if (deferred !== null) {
            waiting[batchIndex] = null;
            _deferredStreams--;
            if (value instanceof Wrapped) {
              deferred.reject(value.originalValue);
            } else {
              deferred.resolve(value);
            }
          } else {
            valuesPending++;
            pending[batchIndex].push(value);
          }
        }

        const {
          reject: rejectExecute,
          resolve: resolveExecute,
          promise: executePromise,
        } = Promise.withResolvers<ExecuteFunction>();
        executePromise.catch(noop); // Guard against unhandledPromiseRejection
        const handleFetchError = (error: Error) => {
          if (finished) {
            console.error(
              `GraphileInternalError<2a6a34e4-a172-4c9a-b74e-b87ccf1b6d47>: Received an error when stream was already finished: ${error}`,
            );
            return;
          }
          finished = true;
          resolveTx();
          txResolved = true;
          cursorOpen = false;
          rejectExecute(error);
          console.error("Error occurred:");
          console.error(error);
          for (let i = 0, l = batch.length; i < l; i++) {
            supplyValue(i, new Wrapped(error));
          }
        };

        withSharedPgClient(
          context,
          (client) => {
            resolveExecute((text, values) =>
              this._executeWithClient(
                client,
                text,
                values,
                undefined,
                undefined,
                false,
              ),
            );
            return tx;
          },
          {
            needsTransaction: true,
            maxClientQueues: this.maxClientQueues,
            name: common.name,
            affinity: common.affinity,
            signature: common.text,
          },
        ).then(null, handleFetchError);
        const execute = await executePromise;

        // eslint-disable-next-line no-inner-declarations
        let fetching = false;
        const fetchNextBatch = async (): Promise<void> => {
          if (fetching) {
            return;
          }
          if (finished) {
            return;
          }
          fetching = true;
          const queryResult = await execute<TOutput>(pullViaCursorSQL, []);
          const { rows } = queryResult;
          if (rows.length < batchFetchSize) {
            releaseCursor();
          }
          for (let i = 0, l = rows.length; i < l; i++) {
            const result = rows[i];
            const valueIndex =
              identifierIndex != null
                ? (result as number[])[identifierIndex]
                : 0;
            const batchIndexes = batchIndexesByValueIndex[valueIndex];
            if (!batchIndexes) {
              throw new Error(
                `GrafastInternalError<8f513ceb-a3dc-4ec7-9ca1-0f0d4576a22d>: could not determine the identifier JSON for value index '${valueIndex}'`,
              );
            }
            for (let i = 0, l = batchIndexes.length; i < l; i++) {
              supplyValue(batchIndexes[i], result);
            }
          }
          fetching = false;
          if (finished) {
            // We've hit the end of the road
            for (let i = 0, l = batch.length; i < l; i++) {
              supplyValue(i, new Wrapped($$FINISHED));
            }
          } else {
            if (valuesPending < batchFetchSize) {
              fetchNextBatch().then(null, handleFetchError);
            }
          }
        };

        // Registers the cursor
        cursorOpen = true;
        await execute<TOutput>(declareCursorSQL, sqlValues);

        // Ensure we release the cursor now we've registered it.
        fetchNextBatch().then(null, handleFetchError);
        function releaseCursor() {
          finished = true;
          if (cursorOpen) {
            cursorOpen = false;
            // Release the cursor
            (async () => {
              // This also closes the cursor
              try {
                await execute(releaseCursorSQL, []);
              } finally {
                if (!txResolved) {
                  resolveTx();
                  txResolved = true;
                  cursorOpen = false;
                }
              }
            })().catch((e) => {
              console.error(`Error occurred whilst closing cursor: ${e}`);
            });
          }
        }
        // IMPORTANT: must *NOT* throw between here and the try block in the callback below
        let remainingBatches = batch.length;
        batch.forEach(({ resultIndex }, batchIndex) => {
          streams[resultIndex] = asyncIteratorWithCleanup(
            (async function* () {
              try {
                for (;;) {
                  yield await getNext(batchIndex);
                }
              } catch (e) {
                if (e === $$FINISHED) {
                  return;
                } else {
                  throw e;
                }
              }
            })(),
            () => {
              remainingBatches--;
              if (remainingBatches === 0) {
                releaseCursor();
              }
            },
          );
        });
      })();
      promise.then(null, (e) => {
        console.error("UNEXPECTED ERROR!");
        console.error(e);
        resolveTx();
        txResolved = true;
        cursorOpen = false;
        batch.forEach(({ resultIndex }) => {
          const stream = streams[resultIndex];
          if (isAsyncIterable(stream)) {
            stream[Symbol.asyncIterator]().throw?.(e)?.then(null, noop);
          }
          const ep = Promise.reject(e);
          // Avoid unhandled promise rejection errors
          ep.then(null, noop);
          streams[resultIndex] = ep;
        });
      });
      promises.push(promise);
    }

    // Avoids UnhandledPromiseRejection error.
    await Promise.allSettled(promises);

    return {
      streams: streams as Array<AsyncIterable<TOutput> | PromiseLike<never>>,
    };
  }

  public executeMutation<T>(
    options: PgExecutorMutationOptions,
    callback: (client: GraphileConfig.DataplanPgClient) => Promise<T>,
  ): Promise<T>;
  /** @deprecated Pass a callback as the second argument instead. */
  public executeMutation<TData>(
    options: DeprecatedPgExecutorMutationOptions,
  ): Promise<PgClientResult<TData>>;
  public async executeMutation<T>(
    options: PgExecutorMutationOptions,
    maybeCallback?: (client: GraphileConfig.DataplanPgClient) => Promise<T>,
  ): Promise<T> {
    const { context, useTransaction } = options;
    const { withPgClient, pgSettings } = context;
    let callback: (client: GraphileConfig.DataplanPgClient) => Promise<T>;
    if (maybeCallback != null) {
      callback = maybeCallback;
    } else {
      const { text, values } = options as DeprecatedPgExecutorMutationOptions;
      if (text === undefined || values === undefined) {
        throw new Error("PgExecutor.executeMutation requires a callback.");
      }
      callback = (client) =>
        this._executeWithClient(
          client,
          text,
          values,
          undefined,
          undefined,
          true,
        ) as Promise<T>;
    }

    // We don't explicitly need a transaction for mutations; but for safety
    // create one unless caller opts out.
    return withPgClient(
      pgSettings,
      useTransaction === false
        ? callback
        : (client) => client.withTransaction(callback),
      { purpose: "dedicated" },
    );
  }
}
exportAs("@dataplan/pg", PgExecutor, "PgExecutor");
