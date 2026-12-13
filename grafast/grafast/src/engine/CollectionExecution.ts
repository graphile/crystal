import { flagError } from "../error.ts";
import type { ExecutionDetails, PromiseOrDirect } from "../interfaces.ts";
import type {
  CollectionFirstPageDemand,
  CollectionPage,
  CollectionPreparation,
  MaterializableCollectionSpec,
} from "../materializableCollection.ts";
import type { Step } from "../step.ts";
import { arrayOfLength, consume, isPromiseLike } from "../utils.ts";
import { CollectionReader, DISCARDED_ITEMS } from "./CollectionReader.ts";

export interface CollectionPosition {
  readonly execution: CollectionExecution;
  readonly index: number;
}

const executionsBySignal = new WeakMap<AbortSignal, Set<CollectionExecution>>();

// A closure in the constructor can keep the first producer alive for the
// entire request, even after its execution has been removed from the set.
function abortCollections(this: AbortSignal) {
  for (const execution of executionsBySignal.get(this)!) {
    execution.destroy();
  }
}

// A combined bucket can select rows from many producer invocations. Group
// its positions once if replay needs per-reader retention.
const replayInputs = new WeakMap<
  ExecutionDetails<[CollectionPosition]>,
  Map<CollectionExecution, number[]>
>();

function readerInputIndexes(
  details: ExecutionDetails<[CollectionPosition]>,
  execution: CollectionExecution,
) {
  let grouped = replayInputs.get(details);
  if (grouped === undefined) {
    grouped = new Map();
    const positions = details.values[0];
    const count = positions.isBatch ? details.count : 1;
    for (let i = 0; i < count; i++) {
      const position = positions.at(i);
      const indexes = grouped.get(position.execution);
      if (indexes === undefined) {
        grouped.set(position.execution, [position.index]);
      } else {
        indexes.push(position.index);
      }
    }
    replayInputs.set(details, grouped);
  }
  return grouped.get(execution)!;
}

/** Temporary ownership while one batch is being projected. After output
 * planning, only the announced stream and defer positions can still run. */
export class CollectionScope {
  owned: Set<CollectionExecution> | undefined;
  private borrowed: Set<CollectionExecution> | undefined;

  borrow(collection: CollectionExecution) {
    const borrowed = (this.borrowed ??= new Set());
    if (!borrowed.has(collection)) {
      collection.retain();
      borrowed.add(collection);
    }
  }
  readers: Set<CollectionReader<any>> | undefined;

  finish() {
    if (this.readers !== undefined) {
      for (const reader of this.readers) reader.close();
    }
    if (this.borrowed !== undefined) {
      for (const collection of this.borrowed) collection.release();
      this.borrowed = undefined;
    }
    if (this.owned !== undefined) {
      for (const execution of this.owned) execution.finishScope();
    }
  }
}

/** A promised spec can arrive after execution has already failed or aborted. */
export function destroyCollection(
  source: MaterializableCollectionSpec<unknown, any, any>,
) {
  try {
    const result = source.onDestroy?.();
    if (isPromiseLike(result)) {
      consume(result);
      throw new Error("Collection onDestroy() must be synchronous");
    }
  } catch (error) {
    console.error("Error destroying materializable collection", error);
  }
}

interface ReplayPosition {
  page: number;
  batch: number;
}

function compareReplayPosition(a: ReplayPosition, b: ReplayPosition): number {
  return a.page === b.page ? a.batch - b.batch : a.page - b.page;
}

/** A target can catch up independently. Beyond the furthest shared batch,
 * every active target must finish projecting before any target advances. A
 * target waiting for a new page has already finished every batch of the old
 * page, including when another target received a smaller initial prefix. */
class CollectionReplay {
  private readonly active = new Set<ReplayPosition>();
  private dependencies: Map<CollectionReplay, number> | undefined;

  private readonly waiting = new Map<
    ReplayPosition,
    PromiseWithResolvers<void>
  >();
  private readonly latest: ReplayPosition = { page: 0, batch: 0 };
  private ready = 0;

  /** The outer stream waits for a nested stream. If another active nesting
   * already leads back here, this target cannot also gate the nested read. */
  waitFor(nested: CollectionReplay): boolean {
    if (this === nested) return true;
    const count = this.dependencies?.get(nested);
    if (count !== undefined) {
      this.dependencies!.set(nested, count + 1);
      return false;
    }
    if (nested.dependsOn(this)) return true;
    (this.dependencies ??= new Map()).set(nested, 1);
    return false;
  }

  // A chain can span many sibling fields even in a shallow operation.
  private dependsOn(group: CollectionReplay): boolean {
    if (this.dependencies === undefined) return false;
    if (this.dependencies.has(group)) return true;
    const pending: CollectionReplay[] = [this];
    const seen = new Set<CollectionReplay>(pending);
    while (pending.length > 0) {
      for (const child of pending.pop()!.dependencies!.keys()) {
        const dependencies = child.dependencies;
        if (dependencies === undefined || seen.has(child)) continue;
        if (dependencies.has(group)) return true;
        seen.add(child);
        pending.push(child);
      }
    }
    return false;
  }

  finishWait(nested: CollectionReplay) {
    const dependencies = this.dependencies!;
    const count = dependencies.get(nested)!;
    if (count > 1) {
      dependencies.set(nested, count - 1);
    } else {
      dependencies.delete(nested);
      if (dependencies.size === 0) this.dependencies = undefined;
    }
  }

  activate(target: ReplayPosition) {
    if (this.active.has(target)) return;
    this.active.add(target);
    if (compareReplayPosition(target, this.latest) > 0) this.ready++;
  }

  advance(target: ReplayPosition, newPage: boolean): Promise<void> | undefined {
    const wasAhead = compareReplayPosition(target, this.latest) > 0;
    if (newPage) {
      target.page++;
      target.batch = 0;
    } else {
      target.batch++;
    }
    if (compareReplayPosition(target, this.latest) <= 0) return;
    if (!wasAhead && this.active.has(target)) this.ready++;
    if (this.ready === this.active.size) this.advanceReady(target);
    if (compareReplayPosition(target, this.latest) <= 0) return;
    const pending = Promise.withResolvers<void>();
    this.waiting.set(target, pending);
    return pending.promise;
  }

  release(target: ReplayPosition) {
    if (
      this.active.delete(target) &&
      compareReplayPosition(target, this.latest) > 0
    ) {
      this.ready--;
    }
    this.waiting.get(target)?.resolve();
    this.waiting.delete(target);
    if (this.waiting.size > 0 && this.ready === this.active.size) {
      this.advanceReady();
    }
  }

  private advanceReady(request?: ReplayPosition) {
    let next: ReplayPosition | undefined;
    if (this.active.size > 0) {
      for (const position of this.active) {
        if (next === undefined || compareReplayPosition(position, next) < 0) {
          next = position;
        }
      }
    } else {
      next = request;
      for (const position of this.waiting.keys()) {
        if (next === undefined || compareReplayPosition(position, next) > 0) {
          next = position;
        }
      }
    }
    if (next === undefined) return;
    this.latest.page = next.page;
    this.latest.batch = next.batch;
    this.ready = 0;
    for (const position of this.active) {
      if (compareReplayPosition(position, next) > 0) this.ready++;
    }
    for (const [position, pending] of this.waiting) {
      if (compareReplayPosition(position, next) <= 0) {
        this.waiting.delete(position);
        pending.resolve();
      }
    }
  }
}

/** Descendants can suspend the same ancestor concurrently. A suspended target
 * still owns its replay history and catches up when its subtree finishes. */
export class ReplayTarget implements ReplayPosition {
  page = 0;
  batch = 0;
  private claimed = false;
  private suspensions = 0;
  private readonly group: CollectionReplay;
  constructor(group: CollectionReplay) {
    this.group = group;
  }

  claim() {
    this.claimed = true;
    if (this.suspensions === 0) this.group.activate(this);
  }

  close() {
    this.claimed = false;
    this.group.release(this);
  }

  waitFor(child: ReplayTarget): boolean {
    const suspended = this.group.waitFor(child.group);
    if (suspended && ++this.suspensions === 1 && this.claimed) {
      this.group.release(this);
    }
    return suspended;
  }

  finishWait(child: ReplayTarget, suspended: boolean) {
    if (suspended) {
      if (--this.suspensions === 0 && this.claimed) this.group.activate(this);
    } else {
      this.group.finishWait(child.group);
    }
  }
}

type ReplayEntries = CollectionPage<any>["results"][number][];

/** Only an unstarted reader can keep the first page and its full history live.
 * Once the primary has copied a page, a skipped input can release its share
 * without changing the results for the other inputs or the producer's arrays. */
class ReplayRetention {
  private all = 1; // The producer's scope can still announce any position.
  private readonly counts: number[];
  private readonly pagesByInput: (ReplayEntries[] | undefined)[];

  constructor(count: number) {
    this.counts = arrayOfLength(count, 0);
    this.pagesByInput = arrayOfLength(count, undefined);
  }

  retain(index?: number) {
    if (index === undefined) {
      this.all++;
    } else {
      this.counts[index]++;
    }
  }

  release(index?: number) {
    if (index === undefined) {
      if (--this.all === 0) {
        for (let i = 0; i < this.counts.length; i++) {
          if (this.counts[i] === 0) this.drop(i);
        }
      }
    } else if (--this.counts[index] === 0 && this.all === 0) {
      this.drop(index);
    }
  }

  private drop(index: number) {
    const history = this.pagesByInput[index];
    if (history === undefined) return;
    for (const results of history) results[index] = DISCARDED_ITEMS;
    this.pagesByInput[index] = undefined;
  }

  accepted(page: { results: CollectionPage<any>["results"] }) {
    const results = page.results.slice();
    page.results = results;
    for (let i = 0; i < results.length; i++) {
      const entry = results[i];
      if (!Array.isArray(entry) || entry.length === 0) continue;
      if (this.all === 0 && this.counts[i] === 0) {
        results[i] = DISCARDED_ITEMS;
      } else {
        (this.pagesByInput[i] ??= []).push(results);
      }
    }
  }
}

export class CollectionExecution {
  readonly count: number;
  private source: MaterializableCollectionSpec<any, any, any> | null;
  private readonly live: Set<CollectionExecution>;
  private readonly readers = new Map<CollectionReader<any>, CollectionScope>();
  private data: Map<string, PromiseOrDirect<readonly unknown[]>> | undefined;
  // Undefined until the first traversal opens, null after it closes.
  private primary: CollectionReader<any> | null | undefined;
  private primaryClaimed = false;
  private readonly replay: CollectionReplay | undefined;
  private reserved: CollectionReader<any> | undefined;
  private readonly preparation: CollectionPreparation<any>;
  private sharedRows: CollectionReader<any> | undefined;
  private holds = 0;
  private pageHolds = 0;
  private retention: ReplayRetention | undefined;
  private readonly readerLayers: ReadonlySet<number> | undefined;
  private firstPage:
    | ((
        options: CollectionFirstPageDemand,
      ) => PromiseOrDirect<CollectionPage<any>>)
    | undefined;
  private prepared = false;
  private closed = false;
  private pendingCalls = 0;
  private readonly scope: CollectionScope;
  private readonly synchronousProducer: Step | undefined;
  private readonly pending: Set<number>;

  constructor(
    source: MaterializableCollectionSpec<any, any, any>,
    count: number,
    signal: AbortSignal,
    preparation: CollectionPreparation<any>,
    positions: readonly number[],
    scope: CollectionScope,
    replayReaders = 1,
    synchronousProducer?: Step,
    readerLayers?: ReadonlySet<number>,
  ) {
    this.readerLayers = readerLayers;
    this.retention =
      count > 1 &&
      preparation.mode === "streamWithReplay" &&
      readerLayers !== undefined &&
      replayReaders > 1 &&
      replayReaders !== Infinity
        ? new ReplayRetention(count)
        : undefined;
    this.scope = scope;
    this.synchronousProducer = synchronousProducer;
    this.count = count;
    this.source = source;
    this.preparation = preparation;
    this.replay =
      preparation.mode === "streamWithReplay"
        ? new CollectionReplay()
        : undefined;
    const readFirst = (options: CollectionFirstPageDemand) => {
      const result = source.getFirstPage(options);
      if (
        synchronousProducer !== undefined &&
        !isPromiseLike(result) &&
        result.next !== false
      ) {
        throw new Error(
          `${synchronousProducer}.getFirstPage() must return a terminal page when isSyncAndSafe`,
        );
      }
      return result;
    };
    if (replayReaders > 1) {
      const replay = this.sharePage(readFirst);
      let remaining = replayReaders;
      this.firstPage = (options) => {
        if (--remaining === 0) this.forgetFirstPage();
        return replay(options);
      };
    } else if (preparation.mode !== "noPages") {
      this.firstPage = (options) => {
        this.firstPage = undefined;
        return readFirst(options);
      };
    }
    this.pending = new Set(positions);
    let live = executionsBySignal.get(signal);
    if (live === undefined) {
      live = new Set();
      executionsBySignal.set(signal, live);
      signal.addEventListener("abort", abortCollections, { once: true });
    }
    this.live = live;
    if (signal.aborted) {
      this.destroy();
      signal.throwIfAborted();
    }
    live.add(this);
    (scope.owned ??= new Set()).add(this);
    try {
      if (source.onPrepare !== undefined) {
        this.prepared = true;
        const result = source.onPrepare(preparation);
        if (isPromiseLike(result)) {
          consume(result);
          throw new Error("Collection onPrepare() must be synchronous");
        }
      }
      signal.throwIfAborted();
      if (positions.length === 0) this.close();
    } catch (error) {
      this.destroy();
      throw error;
    }
  }

  private forgetFirstPage() {
    this.firstPage = undefined;
    this.retention = undefined;
  }

  private observe<T>(
    result: PromiseOrDirect<T>,
    method: string,
  ): PromiseOrDirect<T> {
    if (!isPromiseLike(result)) return result;
    this.pendingCalls++;
    const pending = Promise.resolve(result);
    const finish = () => {
      this.pendingCalls--;
      if (this.closed && this.pendingCalls === 0) this.destroy();
    };
    // Track lifetime separately so consumers can await the original promise.
    void pending.then(finish, finish);
    if (this.synchronousProducer !== undefined) {
      throw new Error(
        `${this.synchronousProducer}.${method}() must be synchronous when isSyncAndSafe`,
      );
    }
    return pending;
  }

  /** Each reader advances over the same pages. A continuation caches its own
   * result, so consuming it never retains the page that supplied it. */
  private sharePage<TOptions>(
    read: (options: TOptions) => PromiseOrDirect<CollectionPage<any>>,
  ): (options: TOptions) => PromiseOrDirect<CollectionPage<any>> {
    let cached: PromiseOrDirect<CollectionPage<any>> | undefined;
    const share = ({
      results,
      next,
    }: CollectionPage<any>): CollectionPage<any> => ({
      results,
      next: next === false ? false : this.sharePage(next),
    });
    return (options) => {
      if (cached !== undefined) return cached;
      try {
        const result = read(options);
        return (cached = isPromiseLike(result)
          ? result.then(share)
          : share(result));
      } catch (error) {
        return (cached = {
          results: arrayOfLength(this.count, flagError(error as Error)),
          next: false,
        });
      }
    };
  }

  get meta() {
    return this.source!.meta;
  }

  waitForActiveStream() {
    if (this.primaryClaimed) return this.primary!.waitForStream();
  }

  readData(key: string): PromiseOrDirect<readonly unknown[]> {
    const cached = this.data?.get(key);
    if (cached !== undefined) return cached;
    const validate = (values: readonly unknown[]) => {
      if (!Array.isArray(values) || values.length !== this.count) {
        throw new Error(
          "Collection data must have one entry per execution input",
        );
      }
      return values;
    };
    const failure = (error: Error) =>
      arrayOfLength(this.count, flagError(error));
    let result: PromiseOrDirect<readonly unknown[]>;
    try {
      const phase = this.preparation.dataKeys.get(key);
      if (phase === undefined) {
        throw new Error(`Unplanned collection data key: ${key}`);
      }
      let ready: PromiseOrDirect<void> = undefined;
      if (phase !== "any") {
        let reader = this.primary;
        if (reader == null) {
          // A keyed selection can run before the rows step opens its reader.
          reader = this.reserved = this.createReader();
        }
        if (phase === "afterFirstPage") {
          ready = reader.firstPageForData(
            this.preparation.mode === "materializeOnly" ? Infinity : null,
          );
        } else {
          if (
            this.reserved === reader &&
            this.preparation.mode !== "streamOnly"
          ) {
            reader.retainRows();
          }
          ready = reader.completeForData(this.primaryClaimed);
        }
      }
      const read = () => {
        const source = this.source;
        if (this.closed || source === null) {
          throw new Error("Collection is closed");
        }
        return source.getData === undefined
          ? arrayOfLength(this.count, undefined)
          : this.observe(source.getData(key), "getData");
      };
      const values = ready === undefined ? read() : ready.then(read);
      result = isPromiseLike(values)
        ? Promise.resolve(values).then(validate).catch(failure)
        : validate(values);
    } catch (error) {
      result = failure(error as Error);
    }
    (this.data ??= new Map()).set(key, result);
    return result;
  }

  openReader(
    scope: CollectionScope,
    retainRows = false,
    details?: ExecutionDetails<[CollectionPosition]>,
  ): CollectionReader<any> {
    const reader = this.reserved ?? this.createReader(details);
    this.reserved = undefined;
    this.readers.set(reader, scope);
    (scope.readers ??= new Set()).add(reader);
    if (retainRows) {
      reader.retainRows();
      this.sharedRows = reader;
    }
    return reader;
  }

  private createReader(details?: ExecutionDetails<[CollectionPosition]>) {
    const isPrimary = this.primary === undefined;
    let inputIndexes: number[] | undefined;
    if (!isPrimary && this.retention !== undefined) {
      if (details === undefined) {
        this.retention.retain();
      } else {
        inputIndexes = readerInputIndexes(details, this);
        for (const index of inputIndexes) this.retention.retain(index);
      }
    }
    const replay = this.replay;
    const target = replay === undefined ? undefined : new ReplayTarget(replay);
    const reader = new CollectionReader(
      {
        getFirstPage: (options) => {
          if (this.firstPage === undefined) {
            throw new Error("Collection first page unavailable");
          }
          return this.firstPage(options);
        },
      },
      this.count,
      () => {
        this.readers.get(reader)?.readers?.delete(reader);
        this.readers.delete(reader);
        if (!isPrimary && this.retention !== undefined) {
          if (inputIndexes === undefined) {
            this.retention.release();
          } else {
            for (const index of inputIndexes) this.retention.release(index);
          }
        }
        target?.close();
        if (this.primary === reader) this.primaryClaimed = false;
        this.checkFinished();
      },
      () => {
        this.readers.get(reader)?.readers?.delete(reader);
        target?.claim();
        if (this.primary === reader) this.primaryClaimed = true;
      },
      this.preparation.maxPrefixLength,
      (result) => this.observe(result, "getFirstPage"),
      target === undefined
        ? undefined
        : (newPage) => replay!.advance(target, newPage),
      isPrimary && this.retention !== undefined
        ? (page) => this.retention?.accepted(page)
        : undefined,
      target,
    );
    if (this.primary === undefined) {
      this.primary = reader;
      for (const phase of this.preparation.dataKeys.values()) {
        if (phase === "afterComplete") {
          reader.keepContinuationForData();
          break;
        }
      }
    }
    return reader;
  }

  fullRows(scope: CollectionScope) {
    // The stream can have been skipped before its rows step ran.
    const reader = this.sharedRows ?? this.openReader(scope, true);
    return reader.fullRows();
  }

  finish(position: number) {
    this.pending.delete(position);
    this.checkFinished();
  }

  retain(layerId?: number, index?: number) {
    this.holds++;
    if (layerId === undefined) {
      this.retention?.retain();
    } else if (this.readerLayers?.has(layerId)) {
      this.pageHolds++;
      this.retention?.retain(index);
    }
  }

  release(layerId?: number, index?: number) {
    this.holds--;
    if (layerId === undefined) {
      this.retention?.release();
    } else if (this.readerLayers?.has(layerId)) {
      this.pageHolds--;
      this.retention?.release(index);
    }
    this.checkFinished();
  }

  finishScope() {
    this.pending.clear();
    if (this.scope.owned?.delete(this)) this.retention?.release();
    this.checkFinished();
  }

  private checkFinished() {
    if (
      this.holds === 0 &&
      this.pending.size === 0 &&
      this.readers.size === 0
    ) {
      this.close();
    } else if (
      this.firstPage !== undefined &&
      this.readerLayers !== undefined &&
      this.pageHolds === 0 &&
      this.primary?.hasReadFirstPage &&
      !this.scope.owned?.has(this)
    ) {
      // Deferred keyed data can still use the primary reader. Only a future
      // item target needs the replay chain starting at the first page.
      this.forgetFirstPage();
    }
  }

  private notifyClose() {
    if (this.closed) return;
    this.closed = true;
    if (this.prepared) {
      try {
        const result = this.source?.onClose?.();
        if (isPromiseLike(result)) {
          consume(result);
          throw new Error("Collection onClose() must be synchronous");
        }
      } catch (error) {
        console.error("Error closing materializable collection", error);
      }
    }
  }

  private close() {
    this.notifyClose();
    if (this.pendingCalls === 0) this.destroy();
  }

  destroy() {
    this.notifyClose();
    const source = this.source;
    if (source === null) return;
    this.source = null;
    this.forgetFirstPage();
    this.scope.owned?.delete(this);
    this.live.delete(this);
    this.data = undefined;
    this.primary?.releaseRows();
    this.primary = null;
    this.reserved = undefined;
    this.sharedRows?.releaseRows();
    this.sharedRows = undefined;
    for (const reader of this.readers.keys()) reader.releaseRows();
    destroyCollection(source);
  }
}
