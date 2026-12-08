import type { FlaggedValue } from "./error.ts";
import type { ExecutionResultValue, PromiseOrDirect } from "./interfaces.ts";
import { isPromiseLike } from "./utils.ts";

export type CollectionDataKey<TData> = keyof TData & string;
export type CollectionDataHint = "immediate" | "firstItem" | "complete";

export type CollectionDataPhase = "any" | "afterFirstPage" | "afterComplete";
export type CollectionMode =
  | "noPages"
  | "materializeOnly"
  | "streamOnly"
  | "streamWithReplay"
  | "streamAndMaterialize";

export interface CollectionPreparation<TData> {
  readonly mode: CollectionMode;
  readonly dataKeys: ReadonlyMap<CollectionDataKey<TData>, CollectionDataPhase>;
  /** Upper bound on the first page's requiredPrefixLength for this invocation. */
  readonly maxPrefixLength: number;
}

/** The page can arrive asynchronously. Its item arrays must contain resolved values. */
export type CollectionPageEntry<TItem> =
  | readonly ExecutionResultValue<TItem>[]
  | null
  | FlaggedValue<Error>;

export interface CollectionPage<TItem> {
  readonly results: readonly CollectionPageEntry<TItem>[];
  /** Called detached, at most once for this page. */
  readonly next:
    | false
    | ((
        this: void,
        options: CollectionPageDemand,
      ) => PromiseOrDirect<CollectionPage<TItem>>);
}

export interface CollectionPageDemand {
  /** Advisory total across every list. Infinity asks to finish before dependents execute. */
  readonly targetItemCount: number | null;
}

export interface CollectionFirstPageDemand extends CollectionPageDemand {
  /** Minimum per open list. Zero requests presence. */
  readonly requiredPrefixLength: number;
}

export interface MaterializableCollectionSpec<
  TItem,
  TData = object,
  TMeta = undefined,
> {
  readonly meta?: TMeta;
  getFirstPage(
    options: CollectionFirstPageDemand,
  ): PromiseOrDirect<CollectionPage<TItem>>;
  getData?<TKey extends CollectionDataKey<TData>>(
    key: TKey,
  ): PromiseOrDirect<readonly ExecutionResultValue<TData[TKey]>[]>;
  onPrepare?(options: CollectionPreparation<TData>): void;
  onClose?(): void;
  onDestroy?(): void;
}

type MaterializedBatch<T> = PromiseOrDirect<readonly T[]>;
interface SinglePageProjections<TEntry, TItem, TData> {
  items(entry: TEntry): CollectionPageEntry<TItem>;
  data<K extends CollectionDataKey<TData>>(
    entry: TEntry,
    key: K,
  ): ExecutionResultValue<TData[K]>;
}

/** @internal A terminal GMC. Its pure projections share the same batch.
 * A connection can expose its meta before any selection asks for the data. */
export class SinglePageCollection<TEntry, TItem, TData, TMeta>
  implements MaterializableCollectionSpec<TItem, TData, TMeta>
{
  readonly count: number;
  readonly meta: TMeta;
  private entries:
    | MaterializedBatch<TEntry>
    | (() => MaterializedBatch<TEntry>);
  private readonly project: SinglePageProjections<TEntry, TItem, TData>;

  constructor(
    count: number,
    meta: TMeta,
    entries: readonly TEntry[] | (() => MaterializedBatch<TEntry>),
    project: SinglePageProjections<TEntry, TItem, TData>,
  ) {
    this.count = count;
    this.meta = meta;
    this.entries = entries;
    this.project = project;
    if (typeof entries !== "function") this.ready(entries);
  }

  private ready(entries: readonly TEntry[]) {
    if (!Array.isArray(entries) || entries.length !== this.count) {
      throw new Error("Invalid materialized collection batch length");
    }
    this.entries = entries;
    return entries;
  }

  /** Start a mandatory read in the producer's phase so it batches with siblings. */
  loadEntries(): MaterializedBatch<TEntry> {
    if (typeof this.entries !== "function") return this.entries;
    try {
      const result = this.entries();
      return isPromiseLike(result)
        ? (this.entries = result.then((entries) => this.ready(entries)))
        : this.ready(result);
    } catch (error) {
      this.entries = () => {
        throw error;
      };
      throw error;
    }
  }

  rows() {
    const entries = this.loadEntries();
    return isPromiseLike(entries)
      ? entries.then((batch) => batch.map(this.project.items))
      : entries.map(this.project.items);
  }

  getFirstPage(): PromiseOrDirect<CollectionPage<TItem>> {
    const rows = this.rows();
    return isPromiseLike(rows) ? rows.then(terminalPage) : terminalPage(rows);
  }

  getData<K extends CollectionDataKey<TData>>(key: K) {
    const project = (entry: TEntry) => this.project.data(entry, key);
    const entries = this.loadEntries();
    return isPromiseLike(entries)
      ? entries.then((batch) => batch.map(project))
      : entries.map(project);
  }
}

function terminalPage<T>(
  results: readonly CollectionPageEntry<T>[],
): CollectionPage<T> {
  return { results, next: false };
}
