import type { FlaggedValue } from "../error.ts";
import { flagError, isFlaggedValue } from "../error.ts";
import type { ExecutionResultValue, PromiseOrDirect } from "../interfaces.ts";
import type {
  CollectionPage,
  CollectionPageEntry,
  MaterializableCollectionSpec,
} from "../materializableCollection.ts";
import { arrayOfLength, isPromiseLike } from "../utils.ts";
import type { ReplayTarget } from "./CollectionExecution.ts";
import { EMPTY_ROWS, STREAM_BATCH_TARGET } from "./ListDelivery.ts";

/** A replayed source page made progress at a position this target skips. */
export const DISCARDED_ITEMS: readonly never[] = Object.freeze([]);

const OPEN = 0;
const CLOSED = 1;
type ListState = typeof OPEN | typeof CLOSED | null | FlaggedValue<Error>;

type Rows<T> = readonly ExecutionResultValue<T>[];

/** One source traversal with a delivery offset per parent. Stream-only reads
 * keep one page. A full-list selection retains rows across pages. */
export class CollectionReader<TItem> {
  private source: Pick<
    MaterializableCollectionSpec<TItem>,
    "getFirstPage"
  > | null;
  private closed = false;
  private continuation: CollectionPage<TItem>["next"] = false;
  private readonly acceptedTail:
    | ((page: CollectionPage<TItem>) => void)
    | undefined;
  private readonly minimumPrefix: number;
  private readonly beforeAdvance:
    | ((newPage: boolean) => Promise<void> | undefined)
    | undefined;
  private readonly observe:
    | (<T>(result: PromiseOrDirect<T>) => PromiseOrDirect<T>)
    | undefined;
  private readonly states: ListState[];
  private rows: Rows<TItem>[];
  // A negative offset means the stream has consumed the terminal null or error.
  private readonly offsets: number[];
  private open: number;
  private started = false;
  // A stream can deliver something without waiting for the next source page.
  private buffered = false;
  private collecting = false;
  private shared = false;
  private full:
    | PromiseOrDirect<readonly CollectionPageEntry<TItem>[]>
    | undefined;
  private pagePending: PromiseWithResolvers<void> | null = null;
  private keepForData = false;
  private discardItems = false;
  private complete: PromiseWithResolvers<void> | undefined;
  private onClose: (() => void) | undefined;
  claim: (() => void) | undefined;
  readonly replayTarget: ReplayTarget | undefined;

  constructor(
    source: Pick<MaterializableCollectionSpec<TItem>, "getFirstPage">,
    count: number,
    onClose?: () => void,
    claim?: () => void,
    minimumPrefix = 0,
    observe?: <T>(result: PromiseOrDirect<T>) => PromiseOrDirect<T>,
    beforeAdvance?: (newPage: boolean) => Promise<void> | undefined,
    acceptedTail?: (page: CollectionPage<TItem>) => void,
    replayTarget?: ReplayTarget,
  ) {
    this.replayTarget = replayTarget;
    this.acceptedTail = acceptedTail;
    this.minimumPrefix = minimumPrefix;
    this.observe = observe;
    this.beforeAdvance = beforeAdvance;
    this.onClose = onClose;
    this.claim = claim;
    this.source = source;
    this.states = arrayOfLength(count, OPEN);
    this.rows = arrayOfLength(count, EMPTY_ROWS);
    this.offsets = arrayOfLength(count, 0);
    this.open = count;
  }

  get hasReadFirstPage() {
    return this.started;
  }

  keepContinuationForData() {
    this.keepForData = true;
  }

  firstPageForData(target: number | null) {
    if (!this.started && !this.closed) return this.readPage(0, target);
  }

  /** Wakes on the terminal page or when the stream relinquishes the reader. */
  waitForStream() {
    if (!this.closed) {
      return (this.complete ??= Promise.withResolvers<void>()).promise;
    }
  }

  completeForData(waitForItems: boolean): PromiseOrDirect<void> {
    if (this.closed) return;
    if (waitForItems) {
      return this.waitForStream()!.then(() => this.completeForData(false));
    }
    if (!this.collecting) {
      this.discardItems = true;
      this.rows = [];
    }
    const target = this.discardItems ? null : Infinity;
    const pending = this.drainAvailablePages(target);
    if (pending !== undefined) return this.finishDrain(pending, target);
  }

  hasMore(index: number): boolean {
    const offset = this.offsets[index];
    return (
      this.rows.length > 0 &&
      offset >= 0 &&
      (this.states[index] !== CLOSED || offset < this.rows[index].length)
    );
  }

  private closeSource() {
    if (this.closed) return;
    this.closed = true;
    this.continuation = false;
    this.source = null;
    this.complete?.resolve();
  }

  /** The list item layer finished consuming. A shared full read can continue. */
  close() {
    if (!this.shared) {
      if (!this.keepForData) this.closeSource();
      this.rows = [];
      this.full = undefined;
      this.buffered = false;
    }
    this.complete?.resolve();
    this.claim = undefined;
    const onClose = this.onClose;
    this.onClose = undefined;
    onClose?.();
  }

  retainRows() {
    this.shared = true;
    this.collectRows();
  }

  private collectRows() {
    if (this.collecting) return;
    this.collecting = true;
    if (this.started && !this.closed) {
      // A data request may have prefetched arrays owned by the producer.
      for (let i = 0; i < this.rows.length; i++) {
        if (this.rows[i].length > 0) this.rows[i] = this.rows[i].slice();
      }
    }
  }

  releaseRows() {
    this.closeSource();
    this.close();
    this.rows = [];
    this.buffered = false;
    this.full = undefined;
    // Wake both consumers on cancellation even if the source is still doing I/O.
    this.pagePending?.resolve();
  }

  private accept(page: CollectionPage<TItem>, prefix: number | null) {
    if (this.closed) return;
    const { next, results } = page;
    const done = next === false;
    if (
      (!done && typeof next !== "function") ||
      !Array.isArray(results) ||
      results.length !== this.states.length
    ) {
      throw new Error("Invalid collection page or batch length");
    }
    let progressed = false;
    for (let i = 0; i < results.length; i++) {
      const state = this.states[i];
      if (state !== OPEN) continue;
      const entry = results[i];
      if (!this.collecting && !this.discardItems) {
        this.rows[i] = EMPTY_ROWS;
        this.offsets[i] = 0;
      }
      if (entry === DISCARDED_ITEMS) {
        progressed = true;
        if (done) this.states[i] = CLOSED;
      } else if (Array.isArray(entry)) {
        if (entry.length > 0) progressed = true;
        if (!this.discardItems && entry.length === 0 && !this.started && done) {
          this.rows[i] = entry;
        }
        if (!this.discardItems && entry.length > 0) {
          const rows = this.rows[i];
          if (!this.collecting || rows === EMPTY_ROWS) {
            this.rows[i] = this.collecting && !done ? entry.slice() : entry;
          } else {
            const dest = rows as ExecutionResultValue<TItem>[];
            for (const row of entry) dest.push(row);
          }
        }
        if (done || (prefix !== null && entry.length < prefix)) {
          this.states[i] = CLOSED;
        }
      } else if (entry === null) {
        this.states[i] = this.started ? CLOSED : null;
      } else if (isFlaggedValue(entry as FlaggedValue)) {
        this.states[i] = entry as FlaggedValue<Error>;
      } else {
        throw new Error("Invalid collection page entry");
      }
      const next = this.states[i];
      if (next !== OPEN) {
        this.open--;
        progressed = true;
      }
    }
    if (!progressed && this.open > 0 && prefix !== 0) {
      throw new Error("Collection page made no progress");
    }
    this.continuation = next;
    this.buffered = this.started = true;
    if (this.open === 0) this.closeSource();
    if (prefix === null) this.acceptedTail?.(page);
  }

  private fail(error: Error) {
    if (this.closed) return;
    const failure = flagError(error);
    for (let i = 0; i < this.states.length; i++) {
      if (this.states[i] === OPEN) this.states[i] = failure;
    }
    this.open = 0;
    this.buffered = true;
    this.closeSource();
  }

  private readPage(
    prefix: number | null,
    target: number | null,
    waitForPeers = false,
  ) {
    if (this.pagePending !== null) return this.pagePending.promise;
    try {
      const source = this.source;
      const requiredPrefix =
        source === null ? null : Math.max(prefix ?? 0, this.minimumPrefix);
      const next = this.continuation;
      this.source = null;
      this.continuation = false;
      let page: PromiseOrDirect<CollectionPage<TItem>>;
      if (source !== null) {
        page = source.getFirstPage({
          requiredPrefixLength: requiredPrefix!,
          targetItemCount: target,
        });
      } else if (next !== false) {
        const wait = waitForPeers ? this.beforeAdvance?.(true) : undefined;
        page =
          wait === undefined
            ? next({ targetItemCount: target })
            : wait.then(() => {
                if (this.closed) {
                  throw new Error(
                    "Collection reader closed before its next page",
                  );
                }
                return next({ targetItemCount: target });
              });
      } else {
        throw new Error("Collection continuation already consumed");
      }
      if (this.observe !== undefined) page = this.observe(page);
      if (isPromiseLike(page)) {
        const pending = (this.pagePending = Promise.withResolvers<void>());
        void this.acceptPending(page, requiredPrefix, pending);
        return pending.promise;
      }
      this.accept(page, requiredPrefix);
    } catch (error) {
      this.fail(error as Error);
    }
  }

  // Cancellation can release the waiting readers before the producer returns.
  private async acceptPending(
    page: PromiseLike<CollectionPage<TItem>>,
    prefix: number | null,
    pending: PromiseWithResolvers<void>,
  ) {
    try {
      this.accept(await page, prefix);
    } catch (error) {
      this.fail(error as Error);
    }
    this.pagePending = null;
    pending.resolve();
  }

  /** Read synchronous pages inline; stop at the first outstanding I/O. */
  private drainAvailablePages(target: number | null = Infinity) {
    while (!this.closed) {
      const pending = this.readPage(null, target, true);
      if (pending !== undefined) return pending;
    }
  }

  private completedLists(): readonly CollectionPageEntry<TItem>[] {
    if (this.open !== 0 || this.rows.length !== this.states.length) {
      throw new Error("Collection rows have been released");
    }
    let result: CollectionPageEntry<TItem>[] | undefined;
    for (let i = 0; i < this.states.length; i++) {
      const state = this.states[i];
      if (typeof state !== "number") {
        (result ??= this.rows.slice())[i] = state;
      }
    }
    return result ?? this.rows;
  }

  private async finishDrain(firstPage: Promise<void>, target: number | null) {
    let pending: Promise<void> | undefined = firstPage;
    do {
      await pending;
      pending = this.drainAvailablePages(target);
    } while (pending !== undefined);
  }

  fullRows() {
    if (this.full === undefined) {
      this.collectRows();
      const page = this.drainAvailablePages();
      this.full =
        page === undefined
          ? this.completedLists()
          : this.finishDrain(page, Infinity).then(() => this.completedLists());
    }
    return this.full;
  }

  waitForBatch() {
    if (this.beforeAdvance === undefined) return;
    if (this.buffered) return this.beforeAdvance(false);
    if (
      !this.closed &&
      this.pagePending === null &&
      this.continuation !== false
    ) {
      return this.beforeAdvance(true);
    }
  }

  nextBatch() {
    return this.take(null);
  }

  take(
    limit: number | null,
  ): PromiseOrDirect<readonly CollectionPageEntry<TItem>[]> {
    if (limit === Infinity) {
      const rows = this.fullRows();
      if (isPromiseLike(rows)) {
        return rows.then((result) => {
          this.close();
          return result;
        });
      }
      this.close();
      return rows;
    }

    if (!this.buffered && !this.closed) {
      const prefix = this.started ? null : limit;
      const pending = this.readPage(prefix, null);
      if (pending !== undefined) return pending.then(() => this.deliver(limit));
    }
    return this.deliver(limit);
  }

  private deliver(limit: number | null) {
    const result: CollectionPageEntry<TItem>[] = arrayOfLength(
      this.states.length,
      EMPTY_ROWS,
    );
    this.buffered = false;
    let capacity = limit === null ? STREAM_BATCH_TARGET : Infinity;
    for (let i = 0; i < result.length; i++) {
      const offset = this.offsets[i];
      if (offset < 0) continue;
      const rows = this.rows[i];
      const state = this.states[i];
      if (rows !== undefined && offset < rows.length) {
        const end = Math.min(
          rows.length,
          offset + Math.min(limit ?? Infinity, capacity),
        );
        if (end > offset) {
          result[i] =
            offset === 0 &&
            end === rows.length &&
            (!this.collecting || this.open === 0)
              ? rows
              : rows.slice(offset, end);
          capacity -= end - offset;
          this.offsets[i] = end;
        }
        if (end === rows.length && !this.collecting) {
          this.rows[i] = EMPTY_ROWS;
          this.offsets[i] = 0;
        }
        if (end < rows.length || typeof state !== "number") {
          this.buffered = true;
        }
      } else if (typeof state !== "number") {
        result[i] = state;
        this.offsets[i] = -1;
      }
    }
    // An active replay target still owns its final projection and nested
    // work. Its publisher closes it when that work finishes.
    if (!this.buffered && this.open === 0 && this.beforeAdvance === undefined) {
      this.close();
    }
    return result;
  }
}
