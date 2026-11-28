import type {
  PgClient,
  PgClientQuery,
  PgClientResult,
  PgExecutorContext,
} from "./executor.ts";

type QueryClient = Pick<PgClient, "query">;

export interface SharedPgClientAdaptor<TPgClient extends PgClient = PgClient> {
  /** Build per-borrower helpers. Issue SQL through client.query. */
  extendSharedClient?(client: QueryClient, source: TPgClient): object;
}

export type SharedPgClient<TAdaptor = unknown> = QueryClient &
  (TAdaptor extends {
    extendSharedClient(
      client: QueryClient,
      source: never,
    ): infer THelpers extends object;
  }
    ? Omit<THelpers, "query" | "withTransaction">
    : unknown);

export interface SharedPgClientOptions {
  /** Stable identity shared by all services or wrappers using this pool. */
  pool?: object;
  /** Connections available to shared and dedicated checkouts. */
  poolSize?: number;
  sharedClientPercentage?: number;
  isPoolWaiting?: () => boolean;
  canAcquireImmediately?: () => boolean;
  idleReservationMs?: number;
  acquisitionTimeoutMs?: number;
}

interface RoutingHints {
  affinity?: symbol;
  name?: string;
  signature?: string;
}

export type WithSharedPgClient<TAdaptor = unknown> = <T>(
  callback: (client: SharedPgClient<TAdaptor>) => Promise<T> | T,
  options?: RoutingHints & {
    needsTransaction?: boolean;
    maxClientQueues?: number;
  },
) => Promise<T>;

interface Borrower {
  /** Null while acquiring or running a query. */
  reservedUntil: number | null;
  stopped: PromiseWithResolvers<never>;
}

class Checkout {
  readonly borrowers = new Set<Borrower>();
  readonly controller = new AbortController();
  readonly affinities = new Set<symbol>();
  readonly names = new Set<string>();
  readonly signatures = new Set<string>();
  readonly done = Promise.withResolvers<void>();
  finished = Promise.resolve();
  client: PgClient | null = null;
  transaction: Transaction | null = null;
  failure: { error: unknown } | null = null;
  closed = false;

  isIdle(at = Infinity) {
    for (const borrower of this.borrowers) {
      if (borrower.reservedUntil === null || borrower.reservedUntil > at) {
        return false;
      }
    }
    return true;
  }

  fail(error: unknown) {
    this.closed = true;
    this.failure ??= { error };
    for (const borrower of this.borrowers) {
      borrower.stopped.reject(error);
    }
  }
}

interface Pending {
  hints: RoutingHints;
  limit: number;
  deadline: number;
  borrower: Borrower;
  available: PromiseWithResolvers<Checkout>;
  opening: Checkout | null;
  acquisitionError: { error: unknown } | null;
}
type AffinityHistory = Pick<Checkout, "affinities" | "names" | "signatures">;

function recordQueryAffinity(
  checkout: AffinityHistory,
  { affinity, name, signature }: RoutingHints,
) {
  if (affinity !== undefined) {
    checkout.affinities.add(affinity);
  }
  if (name !== undefined) {
    checkout.names.add(name);
  }
  if (signature !== undefined) {
    checkout.signatures.add(signature);
  }
}

function matchesQueryAffinity(
  checkout: AffinityHistory,
  { affinity, name, signature }: RoutingHints,
) {
  return (
    (affinity !== undefined && checkout.affinities.has(affinity)) ||
    (name !== undefined && checkout.names.has(name)) ||
    (signature !== undefined && checkout.signatures.has(signature))
  );
}

interface Transaction {
  ready: PromiseWithResolvers<PgClient>;
  done: PromiseWithResolvers<void>;
  finished: Promise<void>;
  reservations: number;
  queries: Set<Promise<unknown>>;
}
interface PoolState {
  limit: number;
  active: Set<Checkout>;
  waiters: Set<() => void>;
}
const pools = new WeakMap<object, PoolState>();

function reclaim(pool: PoolState) {
  const now = performance.now();
  for (const checkout of pool.active) {
    if (
      !checkout.closed &&
      checkout.borrowers.size > 0 &&
      checkout.isIdle(now)
    ) {
      checkout.fail(
        new Error("Shared PostgreSQL client reservation reclaimed"),
      );
      return;
    }
  }
}

function startTransaction(checkout: Checkout, base: PgClient): Transaction {
  const tx: Transaction = {
    ready: Promise.withResolvers(),
    done: Promise.withResolvers(),
    finished: Promise.resolve(),
    reservations: 0,
    queries: new Set(),
  };
  checkout.transaction = tx;
  tx.finished = base
    .withTransaction(
      async (client) => {
        tx.ready.resolve(client);
        await tx.done.promise;
        await Promise.allSettled(tx.queries);
        if (checkout.failure) {
          throw checkout.failure.error;
        }
      },
      { savepoint: false },
    )
    .catch((error) => {
      tx.ready.reject(error);
      checkout.fail(error);
      throw error;
    })
    .finally(() => {
      checkout.transaction = null;
    });
  tx.finished.catch(() => {});
  return tx;
}

// Register before yielding so ending the transaction waits for every query
// submitted to it, even queries issued by ordinary borrowers.
async function submitQuery<TData>(
  checkout: Checkout,
  base: PgClient,
  opts: PgClientQuery,
): Promise<PgClientResult<TData>> {
  const tx = checkout.transaction;
  if (tx?.reservations === 0) {
    await tx.finished;
    return submitQuery<TData>(checkout, base, opts);
  }
  if (checkout.failure !== null) {
    throw checkout.failure.error;
  }
  const query = tx
    ? tx.ready.promise.then((client) => client.query<TData>(opts))
    : base.query<TData>(opts);
  tx?.queries.add(query);
  try {
    return await query;
  } catch (e) {
    checkout.fail(e);
    throw e;
  } finally {
    tx?.queries.delete(query);
  }
}

/** Service metadata for executor contexts assembled from a GraphQL context. */
export const sharedClientDefaults = new WeakMap<
  object,
  {
    options: SharedPgClientOptions;
    adaptor?: SharedPgClientAdaptor;
  }
>();
const byContext = new WeakMap<object, WithSharedPgClient>();

/** Bind shared acquisition to this executor context, including its checkout wrapper. */
export function makeWithSharedPgClient<
  TAdaptor extends object,
  TPgClient extends PgClient = PgClient,
>(
  context: PgExecutorContext<any, TPgClient, TAdaptor> & { adaptor: TAdaptor },
): WithSharedPgClient<TAdaptor>;
export function makeWithSharedPgClient(
  context: PgExecutorContext<any, PgClient, object>,
): WithSharedPgClient;
export function makeWithSharedPgClient(
  context: PgExecutorContext<any, PgClient, object>,
): WithSharedPgClient {
  const existing = byContext.get(context);
  if (existing !== undefined) return existing;

  const service = sharedClientDefaults.get(context.withPgClient);
  const options =
    context.sharedClientOptions === undefined
      ? service?.options
      : { ...service?.options, ...context.sharedClientOptions };
  const adaptor: SharedPgClientAdaptor | undefined =
    context.adaptor ?? service?.adaptor;
  const {
    pool = service?.options.pool ?? context.withPgClient,
    poolSize,
    sharedClientPercentage = 80,
    idleReservationMs = 5000,
    acquisitionTimeoutMs = 5000,
  } = options ?? {};
  if (
    (poolSize !== undefined && (!Number.isInteger(poolSize) || poolSize < 1)) ||
    !(sharedClientPercentage > 0 && sharedClientPercentage <= 100) ||
    !Number.isFinite(idleReservationMs) ||
    idleReservationMs < 0 ||
    !Number.isFinite(acquisitionTimeoutMs) ||
    acquisitionTimeoutMs <= 0
  ) {
    throw new Error("Invalid shared PostgreSQL client limits");
  }
  const maxClients =
    poolSize === undefined
      ? 3
      : Math.max(1, Math.floor((poolSize * sharedClientPercentage) / 100));
  let poolState = pools.get(pool);
  if (poolState === undefined) {
    poolState = { limit: maxClients, active: new Set(), waiters: new Set() };
    pools.set(pool, poolState);
  } else {
    poolState.limit = Math.min(poolState.limit, maxClients);
  }
  const budget = poolState;
  const checkouts = new Set<Checkout>();
  const pending = new Set<Pending>();
  let scheduled: Promise<void> | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;

  function open(speculative: boolean): Checkout {
    const checkout = new Checkout();
    const { signal } = checkout.controller;
    checkouts.add(checkout);
    budget.active.add(checkout);
    checkout.finished = Promise.resolve()
      .then(() => {
        signal.throwIfAborted();
        // Another checkout in this burst may have just taken the last connection.
        if (speculative && options?.canAcquireImmediately?.() === false) {
          checkout.closed = true;
          return;
        }
        return context.withPgClient(
          context.pgSettings,
          async (client) => {
            if (signal.aborted) {
              return;
            }
            checkout.client = client;
            dispatch();
            if (checkout.borrowers.size === 0) {
              checkout.closed = true;
              return;
            }
            await checkout.done.promise;
            if (checkout.failure) {
              throw checkout.failure.error;
            }
          },
          { signal },
        );
      })
      .catch((error) => {
        if (!signal.aborted) {
          checkout.fail(error);
          for (const request of pending) {
            if (
              checkout.client === null &&
              (request.opening === checkout || request.opening === null)
            ) {
              request.acquisitionError = { error };
            }
          }
          throw error;
        }
      })
      .finally(() => {
        checkouts.delete(checkout);
        budget.active.delete(checkout);
        for (const wake of budget.waiters) {
          wake();
        }
      });
    checkout.finished.catch(() => {});
    return checkout;
  }

  function assign(request: Pending, checkout: Checkout) {
    recordQueryAffinity(checkout, request.hints);
    checkout.borrowers.add(request.borrower);
    pending.delete(request);
    request.available.resolve(checkout);
  }
  function enqueue(request: Pending) {
    pending.add(request);
    scheduled ??= Promise.resolve().then(() => {
      scheduled = undefined;
      dispatch(true);
    });
  }
  function dispatch(checkPressure = false) {
    // All requests in this context have the same acquisition timeout.
    const now = performance.now();
    for (const request of pending) {
      if (request.deadline > now) {
        break;
      }
      pending.delete(request);
      request.available.reject(
        new Error("Shared PostgreSQL client acquisition timed out"),
      );
    }
    const ready: Checkout[] = [];
    const openings: Checkout[] = [];
    for (const checkout of checkouts) {
      if (checkout.closed) {
        continue;
      }
      if (checkout.client === null) {
        openings.push(checkout);
      } else {
        ready.push(checkout);
        // Pull matching waiters before offering idle capacity in FIFO order.
        for (const request of pending) {
          if (
            request.opening === checkout ||
            matchesQueryAffinity(checkout, request.hints)
          ) {
            assign(request, checkout);
          }
        }
      }
    }

    // Keep an acquisition only if at least one remaining waiter can use it.
    const unused = new Set(openings);
    let underPressure = false;
    for (const request of pending) {
      const matches = (checkout: Checkout) =>
        matchesQueryAffinity(checkout, request.hints);
      const checkout =
        ready.find(matches) ?? ready.find((candidate) => candidate.isIdle());
      if (checkout !== undefined) {
        assign(request, checkout);
        continue;
      }

      const live = ready.length + openings.length;
      if (live === 0 && request.acquisitionError) {
        pending.delete(request);
        request.available.reject(request.acquisitionError.error);
        continue;
      }
      let opening = openings.find(matches) ?? unused.values().next().value;
      if (opening === undefined && live < request.limit) {
        if (
          budget.active.size >= budget.limit ||
          (live > 0 && options?.canAcquireImmediately?.() === false)
        ) {
          underPressure = true;
        } else if (request.acquisitionError === null) {
          opening = open(live > 0);
          openings.push(opening);
        }
      }
      if (opening !== undefined) {
        unused.delete(opening);
        recordQueryAffinity(opening, request.hints);
        // Without driver counters, an acquisition still waiting on the next
        // pressure check is our signal that the pool may be full.
        if (
          checkPressure &&
          (options?.isPoolWaiting?.() ?? request.opening === opening)
        ) {
          underPressure = true;
        }
      }
      request.opening = opening ?? null;
    }
    // Withdraw unused demand before the next checkout can start or apply settings.
    for (const checkout of unused) {
      checkout.closed = true;
      checkout.controller.abort();
    }
    const first = pending.values().next().value;
    if (first === undefined) {
      budget.waiters.delete(dispatch);
      clearTimeout(timer);
      timer = undefined;
    } else {
      budget.waiters.add(dispatch);
      timer ??= setTimeout(
        () => {
          timer = undefined;
          dispatch(true);
        },
        Math.min(100, first.deadline - performance.now()),
      );
      if (checkPressure && underPressure) {
        reclaim(budget);
      }
    }
  }

  const withSharedPgClient: WithSharedPgClient = async (
    callback,
    hints = {},
  ) => {
    const { needsTransaction = false, maxClientQueues = 3 } = hints;
    const borrower: Borrower = {
      reservedUntil: null,
      stopped: Promise.withResolvers(),
    };
    borrower.stopped.promise.catch(() => {});
    const request: Pending = {
      hints,
      limit: Math.max(1, maxClientQueues),
      deadline: performance.now() + acquisitionTimeoutMs,
      borrower,
      available: Promise.withResolvers(),
      opening: null,
      acquisitionError: null,
    };
    enqueue(request);
    const checkout = await request.available.promise;
    let valid = true;
    let transaction: Transaction | null = null;
    const outstanding = new Set<Promise<unknown>>();
    try {
      const base = checkout.client!;
      let source = base;
      if (needsTransaction) {
        if (checkout.transaction?.reservations === 0) {
          await checkout.transaction.finished;
        }
        if (checkout.closed) {
          throw new Error("Shared PostgreSQL client released");
        }
        transaction = checkout.transaction ?? startTransaction(checkout, base);
        transaction.reservations++;
        source = await transaction.ready.promise;
      }
      borrower.reservedUntil = performance.now() + idleReservationMs;
      const client: SharedPgClient = {
        query<TData>(opts: PgClientQuery) {
          if (!valid || checkout.closed) {
            return Promise.reject(
              new Error("Shared PostgreSQL client released"),
            );
          }
          borrower.reservedUntil = null;
          const result = submitQuery<TData>(checkout, base, opts).finally(
            () => {
              outstanding.delete(result);
              if (outstanding.size === 0) {
                borrower.reservedUntil = performance.now() + idleReservationMs;
                if (pending.size > 0) {
                  dispatch();
                }
              }
            },
          );
          outstanding.add(result);
          return result;
        },
      };
      if (adaptor?.extendSharedClient) {
        const helpers = adaptor.extendSharedClient(client, source);
        if ("query" in helpers || "withTransaction" in helpers) {
          throw new Error(
            "Shared client helpers cannot replace query or expose withTransaction",
          );
        }
        Object.assign(client, helpers);
      }
      const result = callback(client);
      if (outstanding.size === 0 && pending.size > 0) {
        dispatch();
      }
      return await Promise.race([result, borrower.stopped.promise]);
    } finally {
      valid = false;
      await Promise.allSettled(outstanding);
      try {
        if (transaction && --transaction.reservations === 0) {
          // Closing the transaction is still work in flight on this checkout.
          borrower.reservedUntil = null;
          transaction.done.resolve();
          await transaction.finished;
        }
      } finally {
        checkout.borrowers.delete(borrower);
        if (pending.size > 0) {
          dispatch();
        }
        if (checkout.borrowers.size === 0) {
          checkout.closed = true;
          checkout.done.resolve();
          await checkout.finished;
        }
      }
    }
  };
  byContext.set(context, withSharedPgClient);
  return withSharedPgClient;
}
