import type { Pool, PoolClient } from "pg";

import type { WithPgClientOptions } from "../executor.ts";

/** One shared checkout budget per driver pool, including across services. */
const byPool = new WeakMap<Pool | PoolClient, PgClientSlots>();

export function getPgClientSlots(pool: Pool | PoolClient, percentage?: number) {
  if (percentage !== undefined && !(percentage > 0 && percentage <= 100)) {
    throw new Error(
      "sharedClientPercentage must be greater than 0 and at most 100",
    );
  }
  let slots = byPool.get(pool);
  if (slots === undefined) {
    slots = new PgClientSlots("totalCount" in pool ? pool : null);
    byPool.set(pool, slots);
  }
  if (percentage !== undefined) {
    slots.percentage = Math.min(slots.percentage ?? percentage, percentage);
  }
  return slots;
}

class PgClientSlots {
  percentage: number | undefined = undefined;
  private listeners = 0;
  private readonly active = new Set<() => boolean | void>();
  private readonly waiting = new Set<() => void>();
  private timer: ReturnType<typeof setInterval> | null = null;

  private readonly pool: Pool | null;

  constructor(pool: Pool | null) {
    this.pool = pool;
  }

  reserveListener() {
    this.listeners++;
    return () => {
      this.listeners--;
      this.dispatch();
    };
  }

  private available() {
    const pool = this.pool;
    if (pool === null) return this.active.size === 0;
    const max = pool.options.max!;
    const limit = Math.max(
      1,
      Math.floor(((max - this.listeners) * (this.percentage ?? 80)) / 100),
    );
    return (
      this.active.size < limit &&
      pool.waitingCount === 0 &&
      (pool.idleCount > 0 || pool.totalCount < max)
    );
  }

  private dispatch() {
    for (const start of this.waiting) {
      if (!this.available()) {
        break;
      }
      start();
    }
    if (this.waiting.size === 0 && this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
      this.pool?.off("release", this.afterRelease);
    }
  }

  // pg emits 'release' just before it makes the connection available.
  private readonly afterRelease = () => queueMicrotask(() => this.dispatch());

  private reclaim() {
    for (const onFull of this.active) {
      try {
        if (onFull()) {
          break;
        }
      } catch (e) {
        console.error(
          "Error notifying a shared PostgreSQL checkout of pool pressure",
          e,
        );
      }
    }
  }

  withSlot<T>(
    options: WithPgClientOptions | undefined,
    callback: () => Promise<T>,
  ): Promise<T> {
    if (options?.purpose === "listen") {
      const release = this.reserveListener();
      return callback().finally(release);
    } else if (options?.purpose !== "shared") {
      return callback();
    }
    const { signal, onFull } = options;
    if (signal?.aborted) {
      return Promise.reject(signal.reason);
    }
    // The same options may be used for several checkouts.
    const reclaim = () => onFull?.();
    const run = () => {
      this.active.add(reclaim);
      return callback().finally(() => {
        this.active.delete(reclaim);
        this.dispatch();
      });
    };
    if (this.waiting.size === 0 && this.available()) {
      return run();
    }

    return new Promise<T>((resolve, reject) => {
      const start = () => {
        this.waiting.delete(start);
        signal?.removeEventListener("abort", cancel);
        resolve(run());
      };
      const cancel = () => {
        this.waiting.delete(start);
        reject(signal!.reason);
        this.dispatch();
      };
      this.waiting.add(start);
      signal?.addEventListener("abort", cancel, { once: true });
      if (this.timer === null) {
        this.pool?.on("release", this.afterRelease);
        this.timer = setInterval(() => {
          this.dispatch();
          if (this.waiting.size > 0) {
            this.reclaim();
          }
        }, 100);
        this.reclaim();
      }
    });
  }
}
