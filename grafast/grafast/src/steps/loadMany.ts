import type {
  __ItemStep,
  ConnectionOptimizedStep,
  ExecutionDetails,
} from "../index.ts";
import { currentFieldStreamDetails } from "../index.ts";
import type {
  ExecutionDetailsStream,
  GrafastResultsList,
  Maybe,
  PromiseOrDirect,
  Thunk,
} from "../interfaces.ts";
import type { Multistep, UnwrapMultistep } from "../multistep.ts";
import { multistep } from "../multistep.ts";
import { Step } from "../step.ts";
import { recordsMatch } from "../utils.ts";
import type { IOEquivalence, LoadBatchOptions } from "./_loadCommon.ts";
import {
  EMPTY_OBJECT,
  executeLoad,
  getLoadBatchExecutor,
  getLoadParamEntries,
  ioEquivalenceMatches,
  makeAccessMap,
  paramSig,
} from "./_loadCommon.ts";
import { access } from "./access.ts";
import type { PaginationFeatures, PaginationParams } from "./connection.ts";
import { constant } from "./constant.ts";
import { LoadedRecordStep } from "./loadedRecord.ts";

export interface LoadManyInfo<
  TItem,
  TParams extends Record<string, any>,
  TShared = never,
> {
  shared: TShared;
  attributes: ReadonlyArray<keyof TItem>;
  params: Readonly<Partial<TParams>>;

  /** @deprecated Please use `shared` instead (it's simply renamed) */
  unary: TShared;
}

export type LoadManyCallback<
  TLookup,
  TItem,
  TData extends Maybe<ReadonlyArrayOrAsyncIterable<Maybe<TItem>>> = Maybe<
    ReadonlyArrayOrAsyncIterable<Maybe<TItem>>
  >,
  TParams extends Record<string, any> = Record<string, any>,
  TShared = never,
> = {
  (
    lookups: ReadonlyArray<TLookup>,
    info: LoadManyInfo<TItem, TParams, TShared>,
  ): PromiseOrDirect<ReadonlyArray<PromiseOrDirect<TData>>>;
  displayName?: string;
};

/**
 * A TypeScript Identity Function to help you strongly type your
 * LoadManyCallback.
 */
export function loadManyCallback<
  TLookup,
  TItem,
  TData extends Maybe<ReadonlyArrayOrAsyncIterable<Maybe<TItem>>> = Maybe<
    ReadonlyArrayOrAsyncIterable<Maybe<TItem>>
  >,
  TParams extends Record<string, any> = Record<string, any>,
  TShared = never,
>(
  load: LoadManyCallback<TLookup, TItem, TData, TParams, TShared>,
): LoadManyCallback<TLookup, TItem, TData, TParams, TShared> {
  return load;
}

/**
 * A TypeScript Identity Function to help you strongly type your
 * LoadManyLoader.
 */
export function loadManyLoader<
  const TSpec,
  TItem,
  TData extends Maybe<ReadonlyArrayOrAsyncIterable<Maybe<TItem>>> = Maybe<
    ReadonlyArrayOrAsyncIterable<Maybe<TItem>>
  >,
  TParams extends Record<string, any> = Record<string, any>,
  const TShared extends Multistep = never,
>(
  load: LoadManyLoader<TSpec, TItem, TData, TParams, TShared>,
): LoadManyLoader<TSpec, TItem, TData, TParams, TShared> {
  return load;
}

interface LoadManyBaseParams {
  [key: string]: Maybe<any>;
  reverse?: Maybe<boolean>;
  after?: Maybe<string>;
  offset?: Maybe<number>;
  limit?: Maybe<number>;
}

export type LoadManyAwaitedData<TData> =
  TData extends ReadonlyArray<infer TItem>
    ? ReadonlyArray<Awaited<TItem>>
    : TData extends AsyncIterable<infer TItem>
      ? AsyncIterable<Awaited<TItem>>
      : TData;

export class LoadManyStep<
    const TLookup extends Multistep,
    TItem,
    TData extends Maybe<ReadonlyArrayOrAsyncIterable<Maybe<TItem>>>, // loadMany
    TParams extends LoadManyBaseParams = any,
    const TShared extends Multistep = never,
  >
  extends Step<TData>
  implements Partial<ConnectionOptimizedStep<TItem, any, any, any>>
{
  static $$export = { moduleName: "grafast", exportName: "LoadManyStep" };

  public isSyncAndSafe = false;

  private loadInfo: LoadBatchOptions<
    UnwrapMultistep<TLookup>,
    TItem,
    TData,
    TParams,
    UnwrapMultistep<TShared>
  > | null = null;
  private paramEntries: readonly (readonly [string, number])[] | null = null;

  private attributes = new Set<keyof TItem>();
  private paramDepIdByKey: {
    [TKey in keyof TParams]: number;
  } = Object.create(null);
  private sharedDepId: number | null = null;
  private ioEquivalence: IOEquivalence<UnwrapMultistep<TLookup>> | null;
  private load: LoadManyCallback<
    UnwrapMultistep<TLookup>,
    TItem,
    TData,
    TParams,
    UnwrapMultistep<TShared>
  >;
  public paginationSupport?: PaginationFeatures;
  private name: Maybe<string>;
  private batchExecutor: ReturnType<typeof getLoadBatchExecutor>;

  /** Direct field stream */
  private _fieldMightStream: boolean;
  /** Maybe its a connection with a `nodes @stream` or `edges @stream`. Null = unknown */
  private _fieldMightStreamViaConnection: boolean | null = null;

  constructor(
    lookup: TLookup,
    loader: LoadManyLoader<
      UnwrapMultistep<TLookup>,
      TItem,
      TData,
      TParams,
      TShared
    >,
  ) {
    super();
    const $streamDetails = currentFieldStreamDetails();
    this._fieldMightStream = $streamDetails != null && $streamDetails !== true;

    const { load, shared, ioEquivalence, paginationSupport } = loader;
    this.name = loader.name || load.displayName || load.name;
    this.load = load;
    if (typeof this.load !== "function") {
      throw new Error(
        `Invalid options passed to LoadManyStep - there must be a 'load' function!`,
      );
    }
    this.ioEquivalence = ioEquivalence ?? null;
    this.batchExecutor = getLoadBatchExecutor(lookup);

    const $lookup = multistep(lookup);
    this.addDependency($lookup);

    if (shared != null) {
      const $shared = multistep(shared, "loadUnary");
      this.sharedDepId = this.addUnaryDependency($shared);
    }

    if (!paginationSupport) {
      delete this.applyPagination;
    } else {
      this.paginationSupport = paginationSupport;
    }
  }

  addStreamDetails?(
    $streamDetails: Step<ExecutionDetailsStream | null> | null,
  ) {
    if ($streamDetails === null) {
      this._fieldMightStreamViaConnection = false;
    } else {
      if (this._fieldMightStreamViaConnection === null) {
        this._fieldMightStreamViaConnection = true;
      }
    }
  }

  private mightHaveStream() {
    return (
      this._fieldMightStream || this._fieldMightStreamViaConnection || false
    );
  }

  toStringMeta() {
    return this.name ?? null;
  }
  private _accessMap: Record<string, Step> | null = null;
  private getAccessMap(): Record<string, Step> {
    return (this._accessMap ??= makeAccessMap(
      this.getDep(0),
      this.ioEquivalence,
    ));
  }
  listItem($item: Step) {
    return new LoadedRecordStep<
      TItem,
      TData extends Maybe<ReadonlyArrayOrAsyncIterable<infer U>>
        ? U extends Maybe<TItem>
          ? U
          : never
        : never,
      TParams
    >(this, $item, false, this.toStringMeta(), this.getAccessMap());
  }
  setParam<TParamKey extends keyof TParams>(
    paramKey: TParamKey,
    value: TParams[TParamKey] | Step<Maybe<TParams[TParamKey]>>,
  ): void {
    this.paramDepIdByKey[paramKey] = this.addUnaryDependency(
      value instanceof Step ? value : constant(value),
    );
  }
  setParams<
    TParams extends {
      [key in keyof TParams]?: TParams[key] | Step<Maybe<TParams[key]>>;
    },
  >(params: TParams): void {
    for (const [key, val] of Object.entries(params)) {
      this.setParam(key, val as any);
    }
  }
  addAttributes(attributes: Set<keyof TItem>): void {
    for (const attribute of attributes) {
      this.attributes.add(attribute);
    }
  }
  public deduplicate(peers: readonly LoadManyStep<any, any, any, any, any>[]) {
    return peers.filter(
      (p) =>
        p.load === this.load &&
        p.batchExecutor === this.batchExecutor &&
        ioEquivalenceMatches(p.ioEquivalence, this.ioEquivalence) &&
        recordsMatch(p.paramDepIdByKey, this.paramDepIdByKey),
    );
  }
  public deduplicatedWith(
    replacement: LoadManyStep<any, any, any, any, any>,
  ): void {
    for (const attr of this.attributes) {
      replacement.attributes.add(attr);
    }
  }
  _paramSig?: string;
  getParamSignature() {
    return (this._paramSig ??= paramSig(
      this.paramDepIdByKey,
      (depId) => this.getDepOptions(depId).step.id,
    ));
  }

  optimize() {
    if (this.mightHaveStream()) {
      // TODO: prompt users to disable this if they don't need it.
      this.cloneStreams = true;
    }
    return this;
  }

  finalize() {
    // Find all steps of this type that use the same callback and have
    // equivalent params and then match their list of attributes together.
    const paramSig = this.getParamSignature();
    const kin = this.operationPlan
      .getStepsByStepClass(LoadManyStep)
      .filter((step) => {
        if (step.id === this.id) return false;
        if (step.load !== this.load) return false;
        if (step.getParamSignature() !== paramSig) return false;
        return true;
      });
    for (const otherStep of kin) {
      this.loadInfo ??= otherStep.loadInfo as unknown as typeof this.loadInfo;
      for (const attr of otherStep.attributes) {
        this.attributes.add(attr as any);
      }
    }

    // Build the loadOptions
    this.loadInfo ??= {
      load: this.load,
      attributes: Object.freeze([...this.attributes].sort()),
      shared: undefined,
      params: EMPTY_OBJECT,
    };
    this.paramEntries = getLoadParamEntries(
      this.sharedDepId,
      this.paramDepIdByKey,
    );

    super.finalize();
  }

  execute(
    details: ExecutionDetails<readonly [UnwrapMultistep<TLookup>, ...any[]]>,
  ): PromiseOrDirect<GrafastResultsList<TData>> {
    return executeLoad<
      UnwrapMultistep<TLookup>,
      TItem,
      TData,
      TParams,
      UnwrapMultistep<TShared>
    >(
      details,
      this.sharedDepId,
      this.paramEntries,
      this.loadInfo!,
      this.batchExecutor,
    );
  }

  applyPagination?($params: Step<PaginationParams<any>>): void {
    this.setParam("reverse", access($params, "reverse"));
    this.setParam("after", access($params, "after"));
    this.setParam("offset", access($params, "offset"));
    this.setParam("limit", access($params, "limit"));
  }

  connectionClone() {
    const lookup = this.getDep(0) as TLookup;
    const { load, ioEquivalence } = this;
    const shared =
      this.sharedDepId !== null
        ? (this.getDep(this.sharedDepId) as TShared)
        : (null as any as TShared);
    const $clone = new LoadManyStep(lookup, {
      load,
      shared,
      ioEquivalence,
    });

    $clone.batchExecutor = this.batchExecutor;

    // Copy attributes?
    for (const attr of this.attributes) {
      $clone.attributes.add(attr);
    }

    // Clone over all params except for pagination params
    for (const [key, depId] of Object.entries(this.paramDepIdByKey)) {
      if (
        key === "reverse" ||
        key === "after" ||
        key === "offset" ||
        key === "limit"
      ) {
        // Skip pagination param
        continue;
      }
      $clone.setParam(key, this.getDep(depId) as Step<any>);
    }

    return $clone as typeof $clone &
      ConnectionOptimizedStep<any, any, any, any>;
  }
}

export interface LoadManyLoader<
  TSpec,
  TItem,
  TData extends Maybe<ReadonlyArrayOrAsyncIterable<Maybe<TItem>>> = Maybe<
    ReadonlyArrayOrAsyncIterable<Maybe<TItem>>
  >,
  TParams extends LoadManyBaseParams = LoadManyBaseParams,
  TShared extends Multistep = never,
> {
  /**
   * The function that actually loads data from the backend
   */
  load: LoadManyCallback<
    TSpec,
    TItem,
    TData,
    TParams,
    UnwrapMultistep<TShared>
  >;

  /** Name your function (for plan diagrams/debugging) */
  name?: string;

  /**
   * Details of anything your `load` function will need access to, for example
   * database connections, API clients, etc.
   */
  shared?: Thunk<TShared>;

  /**
   * Details of which attributes on the output are equivalent to those on the
   * input (if any), useful for reducing unnecessary fetches (e.g. load the
   * friends of a user by their id without ever loading the user).
   */
  ioEquivalence?: IOEquivalence<TSpec>;

  /**
   * Describes the feature the `load` function supports relating to pagination.
   * Even an empty object indicates that the load function supports `limit`, so
   * if this is not supported do not set this attribute.
   */
  paginationSupport?: PaginationFeatures;
}

export function loadMany<
  const TLookup extends Multistep,
  TItem,
  TData extends Maybe<ReadonlyArrayOrAsyncIterable<Maybe<TItem>>> = Maybe<
    ReadonlyArrayOrAsyncIterable<Maybe<TItem>>
  >,
  TParams extends Record<string, any> = Record<string, any>,
  const TShared extends Multistep = never,
>(
  lookup: TLookup,
  loader:
    | LoadManyCallback<
        UnwrapMultistep<TLookup>,
        Awaited<TItem>,
        LoadManyAwaitedData<TData>,
        TParams,
        TShared
      >
    | LoadManyLoader<
        UnwrapMultistep<TLookup>,
        Awaited<TItem>,
        LoadManyAwaitedData<TData>,
        TParams,
        TShared
      >,
): LoadManyStep<
  UnwrapMultistep<TLookup>,
  Awaited<TItem>,
  LoadManyAwaitedData<TData>,
  TParams,
  UnwrapMultistep<TShared>
> {
  if (arguments.length > 2) {
    throw new Error(
      "The signature of loadMany has changed, additional arguments should now be passed via a 'loader' object: `loadMany(lookup, loader)` where `loader` is either a `load` function or object containing it `{ load, shared?, ioEquivalence?, paginationSupport? }`",
    );
  }
  return new LoadManyStep(
    lookup,
    typeof loader === "function"
      ? ({ load: loader } as LoadManyLoader<
          UnwrapMultistep<TLookup>,
          Awaited<TItem>,
          LoadManyAwaitedData<TData>,
          TParams,
          TShared
        >)
      : loader,
  );
}

type ReadonlyArrayOrAsyncIterable<T> =
  | ReadonlyArray<T>
  | AsyncIterable<T, void, unknown>;
