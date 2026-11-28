import type {
  PgClient,
  WithPgClient,
  WithPgClientOptions,
} from "./executor.ts";
import {
  sharedClientDefaults,
  type SharedPgClientAdaptor,
  type SharedPgClientOptions,
} from "./sharedClient.ts";

type PromiseOrDirect<T> = T | PromiseLike<T>;

/** @experimental */
export interface PgAdaptor<
  TAdaptor extends
    keyof GraphileConfig.PgAdaptors = keyof GraphileConfig.PgAdaptors,
> extends SharedPgClientAdaptor<GraphileConfig.PgAdaptors[TAdaptor]["client"]> {
  createWithPgClient: (
    adaptorSettings: GraphileConfig.PgAdaptors[TAdaptor]["adaptorSettings"],
    variant?: "SUPERUSER" | string | null,
  ) => PromiseOrDirect<
    WithPgClient<GraphileConfig.PgAdaptors[TAdaptor]["client"]>
  >;
  makePgService: (
    options: GraphileConfig.PgAdaptors[TAdaptor]["makePgServiceOptions"],
  ) => GraphileConfig.PgServiceConfiguration<TAdaptor>;
}

/**
 * Is "thenable".
 */
export function isPromiseLike<T>(
  t: T | Promise<T> | PromiseLike<T>,
): t is PromiseLike<T> {
  return t != null && typeof (t as any).then === "function";
}

interface PoolCounters {
  options: { max: number };
  totalCount: number;
  idleCount: number;
  waitingCount: number;
}

function hasPoolCounters(pool: object): pool is PoolCounters {
  const counters = pool as Partial<PoolCounters>;
  return (
    typeof counters.options?.max === "number" &&
    typeof counters.totalCount === "number" &&
    typeof counters.idleCount === "number" &&
    typeof counters.waitingCount === "number"
  );
}

/** Services can supply a budget explicitly or expose a pool with public counters. */
function servicePoolOptions(
  service: GraphileConfig.PgServiceConfiguration<any>,
  watch: boolean,
): SharedPgClientOptions {
  const settings = service.adaptorSettings as
    | { pool?: unknown; poolClient?: unknown }
    | undefined;
  const pool = settings?.pool;
  const poolClient = settings?.poolClient;
  const options = service.sharedClientOptions;
  if (pool != null && typeof pool === "object" && hasPoolCounters(pool)) {
    const reserved = Number(service.pgSubscriber != null) + Number(watch);
    return {
      pool,
      poolSize: Math.max(1, pool.options.max - reserved),
      canAcquireImmediately: () =>
        pool.waitingCount === 0 &&
        (pool.idleCount > 0 || pool.totalCount < pool.options.max),
      isPoolWaiting: () => pool.waitingCount > 0,
      ...options,
    };
  }
  if (poolClient != null && typeof poolClient === "object") {
    return { pool: poolClient, poolSize: 1, ...options };
  }
  return {
    pool: pool != null && typeof pool === "object" ? pool : service,
    ...options,
  };
}

/** Keep request wrappers on the service's physical pool budget. */
export function registerPgServiceWithPgClient(
  withPgClient: WithPgClient,
  service: GraphileConfig.PgServiceConfiguration<any>,
  watch = false,
) {
  sharedClientDefaults.set(withPgClient, {
    options: servicePoolOptions(service, watch),
    adaptor: service.adaptor,
  });
}

const isTest = process.env.NODE_ENV === "test";

interface PgClientBySourceCacheValue<
  TPgClient extends PgClient = GraphileConfig.DataplanPgClient,
> {
  withPgClient: WithPgClient<TPgClient>;
  retainers: number;
}

const withPgClientDetailsByConfigCache = new Map<
  GraphileConfig.PgServiceConfiguration<any>,
  PromiseOrDirect<PgClientBySourceCacheValue>
>();

/**
 * Get or build the 'withPgClient' callback function for a given database
 * config, caching it to make future lookups faster.
 */
export function getWithPgClientFromPgService<
  TAdaptor extends
    keyof GraphileConfig.PgAdaptors = keyof GraphileConfig.PgAdaptors,
>(
  config: GraphileConfig.PgServiceConfiguration<TAdaptor>,
): PromiseOrDirect<
  WithPgClient<GraphileConfig.PgAdaptors[TAdaptor]["client"]>
> {
  type TPgClient = GraphileConfig.PgAdaptors[TAdaptor]["client"];
  const existing = withPgClientDetailsByConfigCache.get(config);
  if (existing) {
    if (isPromiseLike(existing)) {
      return existing.then((v) => {
        v.retainers++;
        return v.withPgClient as WithPgClient<TPgClient>;
      });
    } else {
      existing.retainers++;
      return existing.withPgClient as WithPgClient<TPgClient>;
    }
  } else {
    const promise = (async () => {
      const factory = config.adaptor?.createWithPgClient;
      if (typeof factory !== "function") {
        throw new Error(
          `'${config.adaptor}' does not look like a withPgClient adaptor - please ensure it exports a method called 'createWithPgClient'`,
        );
      }

      const originalWithPgClient = await factory(config.adaptorSettings);
      const withPgClient = ((...args) =>
        originalWithPgClient.apply(null, args)) as WithPgClient;
      registerPgServiceWithPgClient(withPgClient, config);
      const cachedValue: PgClientBySourceCacheValue = {
        withPgClient,
        retainers: 1,
      };
      let released = false;
      withPgClient.release = () => {
        cachedValue.retainers--;

        // To allow for other promises to resolve and add/remove from the retaininers, check after a tick
        const tid = setTimeout(
          () => {
            if (cachedValue.retainers === 0 && !released) {
              released = true;
              withPgClientDetailsByConfigCache.delete(config);
              return originalWithPgClient.release?.();
            }
            // TODO: this used to be zero, but that seems really inefficient...
            // Figure out why I did that?
            // }, 0);
          },
          isTest ? 500 : 5000,
        );
        tid.unref?.(); // Don't block process exit
      };
      withPgClientDetailsByConfigCache.set(config, cachedValue);
      return cachedValue;
    })();
    if (!withPgClientDetailsByConfigCache.has(config)) {
      withPgClientDetailsByConfigCache.set(config, promise);
    }
    promise.catch(() => {
      withPgClientDetailsByConfigCache.delete(config);
    });
    return promise.then((v) => v.withPgClient as WithPgClient<TPgClient>);
  }
}

export async function withPgClientFromPgService<T>(
  config: GraphileConfig.PgServiceConfiguration,
  pgSettings: Record<string, string | undefined> | null,
  callback: (client: GraphileConfig.DataplanPgClient) => T | Promise<T>,
  options?: WithPgClientOptions,
): Promise<T> {
  const withPgClientFromPgService = getWithPgClientFromPgService(config);
  const withPgClient = isPromiseLike(withPgClientFromPgService)
    ? await withPgClientFromPgService
    : withPgClientFromPgService;
  try {
    options?.signal?.throwIfAborted();
    return await withPgClient(pgSettings, callback, options);
  } finally {
    withPgClient.release!();
  }
}

// We don't cache superuser withPgClients
export async function withSuperuserPgClientFromPgService<T>(
  config: GraphileConfig.PgServiceConfiguration,
  pgSettings: Record<string, string | undefined> | null,
  callback: (client: GraphileConfig.DataplanPgClient) => T | Promise<T>,
): Promise<T> {
  const withPgClient = await config.adaptor.createWithPgClient(
    config.adaptorSettings,
    "SUPERUSER",
  );
  try {
    return await withPgClient(pgSettings, callback);
  } finally {
    withPgClient.release?.();
  }
}
