import type { ExecutionDetails } from "../index.ts";
import type {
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
import { constant } from "./constant.ts";

export interface LoadOneInfo<
  TItem,
  TParams extends Record<string, any>,
  TShared = never,
> {
  shared: TShared;
  attributes: ReadonlyArray<keyof TItem>;
  params: Readonly<Partial<TParams>>;

  /** @deprecated Please use 'shared' instead. It's simply renamed */
  unary: TShared;
}

export type LoadOneCallback<
  TSpec,
  TItem,
  TData extends Maybe<TItem> = Maybe<TItem>,
  TParams extends Record<string, any> = Record<string, any>,
  TUnarySpec = never,
> = {
  (
    specs: ReadonlyArray<TSpec>,
    info: LoadOneInfo<TItem, TParams, TUnarySpec>,
  ): PromiseOrDirect<ReadonlyArray<PromiseOrDirect<TData>>>;
  displayName?: string;
};

/**
 * A TypeScript Identity Function to help you strongly type your
 * LoadOneCallback.
 */
export function loadOneCallback<
  TSpec,
  TItem,
  TData extends Maybe<TItem> = Maybe<TItem>,
  TParams extends Record<string, any> = Record<string, any>,
  TUnarySpec = never,
>(
  load: LoadOneCallback<TSpec, TItem, TData, TParams, TUnarySpec>,
): LoadOneCallback<TSpec, TItem, TData, TParams, TUnarySpec> {
  return load;
}

/**
 * A TypeScript Identity Function to help you strongly type your
 * LoadOneLoader.
 */
export function loadOneLoader<
  TSpec,
  TItem,
  TData extends Maybe<TItem> = Maybe<TItem>,
  TParams extends Record<string, any> = Record<string, any>,
  TShared extends Multistep = never,
>(
  load: LoadOneLoader<TSpec, TItem, TData, TParams, TShared>,
): LoadOneLoader<TSpec, TItem, TData, TParams, TShared> {
  return load;
}

type LoadOneGetStep<
  TData,
  TAttr extends keyof Exclude<TData, null | undefined>,
> = Step<
  | Exclude<TData, null | undefined>[TAttr]
  | (Extract<TData, null | undefined> extends never ? never : undefined)
>;

export class LoadOneStep<
  const TLookup extends Multistep,
  TItem,
  TData extends Maybe<TItem>,
  TParams extends Record<string, any>,
  const TShared extends Multistep = never,
> extends Step<TData> {
  static $$export = { moduleName: "grafast", exportName: "LoadOneStep" };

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
  private load: LoadOneCallback<
    UnwrapMultistep<TLookup>,
    TItem,
    TData,
    TParams,
    UnwrapMultistep<TShared>
  >;
  private name: Maybe<string>;
  private readonly batchExecutor: ReturnType<typeof getLoadBatchExecutor>;
  constructor(
    lookup: TLookup,
    loader: LoadOneLoader<
      UnwrapMultistep<TLookup>,
      TItem,
      TData,
      TParams,
      TShared
    >,
  ) {
    super();

    const { load, shared, ioEquivalence } = loader;
    this.name = loader.name || load.displayName || load.name;
    this.load = load;
    if (typeof this.load !== "function") {
      throw new Error(
        `Invalid options passed to LoadOneStep - there must be a 'load' function!`,
      );
    }
    this.ioEquivalence = ioEquivalence ?? null;
    this.batchExecutor = getLoadBatchExecutor(lookup);

    const $spec = multistep(lookup);
    this.addDependency($spec);

    if (shared != null) {
      const $shared = multistep(shared, "loadUnary");
      this.sharedDepId = this.addUnaryDependency($shared);
    }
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

  setParam<TParamKey extends keyof TParams>(
    paramKey: TParamKey,
    value: TParams[TParamKey] | Step<TParams[TParamKey]>,
  ): void {
    this.paramDepIdByKey[paramKey] = this.addUnaryDependency(
      value instanceof Step ? value : constant(value),
    );
  }
  setParams<
    TParams extends {
      [key in keyof TParams]?: TParams[key] | Step<TParams[key]>;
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
  public deduplicate(peers: readonly LoadOneStep<any, any, any, any, any>[]) {
    return peers.filter(
      (p) =>
        p.load === this.load &&
        p.batchExecutor === this.batchExecutor &&
        ioEquivalenceMatches(p.ioEquivalence, this.ioEquivalence) &&
        recordsMatch(p.paramDepIdByKey, this.paramDepIdByKey),
    );
  }
  public deduplicatedWith(
    replacement: LoadOneStep<any, any, any, any, any>,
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
  finalize() {
    // Find all steps of this type that use the same callback and have
    // equivalent params and then match their list of attributes together.
    const paramSig = this.getParamSignature();
    const kin = this.operationPlan
      .getStepsByStepClass(LoadOneStep)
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

    // Build the loadInfo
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

  // Things that were originally in LoadedRecordStep
  __inferGet?: {
    [TAttr in keyof Exclude<TData, null | undefined> & string]: LoadOneGetStep<
      TData,
      TAttr
    >;
  };
  get<TAttr extends keyof Exclude<TData, null | undefined> & (string | number)>(
    attr: TAttr,
  ): LoadOneGetStep<TData, TAttr> {
    return this.cacheStep("get", attr, () =>
      this._getInner(attr),
    ) as LoadOneGetStep<TData, TAttr>;
  }
  private _getInner<
    TAttr extends keyof Exclude<TData, null | undefined> & (string | number),
  >(attr: TAttr) {
    if (this.operationPlan.phase === "plan") {
      // Allow auto-collapsing of the waterfall by knowing keys are equivalent
      const accessMap = this.getAccessMap();
      const $step = accessMap[attr as any];
      if ($step) {
        return $step;
      }
    }

    this.attributes.add(attr as keyof TItem);
    return access(this, attr);
  }
}

export interface LoadOneLoader<
  TSpec,
  TItem,
  TData extends Maybe<TItem> = Maybe<TItem>,
  TParams extends Record<string, any> = Record<string, any>,
  TShared extends Multistep = never,
> {
  /**
   * The function that actually loads data from the backend
   */
  load: LoadOneCallback<TSpec, TItem, TData, TParams, UnwrapMultistep<TShared>>;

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
}

/**
 * Loads an individual record identified by the `lookup` using the `loader`.
 *
 * @param lookup - A step/multistep representing the value to look up - could be an
 * identifier or combination of identifiers.
 * @param loader - The function to load this, or a LoadManyLoader object containing such a function
 */
export function loadOne<
  const TLookup extends Multistep,
  TItem,
  TData extends Maybe<TItem> = Maybe<TItem>,
  TParams extends Record<string, any> = Record<string, any>,
  const TShared extends Multistep = never,
>(
  lookup: TLookup,
  loader:
    | LoadOneCallback<
        UnwrapMultistep<TLookup>,
        Awaited<TItem>,
        Awaited<TData>,
        TParams,
        never // If you want context, you must use the loader object
      >
    | LoadOneLoader<
        UnwrapMultistep<TLookup>,
        Awaited<TItem>,
        Awaited<TData>,
        TParams,
        TShared
      >,
): LoadOneStep<
  UnwrapMultistep<TLookup>,
  Awaited<TItem>,
  Awaited<TData>,
  TParams,
  TShared
> {
  if (arguments.length > 2) {
    throw new Error(
      "The signature of loadOne has changed, additional arguments should now be passed via a 'loader' object: `loadOne(lookup, loader)` where `loader` is either a `load` function or object containing it `{ load, shared?, ioEquivalence?, paginationSupport? }`",
    );
  }
  return new LoadOneStep(
    lookup,
    typeof loader === "function"
      ? ({ load: loader } as LoadOneLoader<
          UnwrapMultistep<TLookup>,
          Awaited<TItem>,
          Awaited<TData>,
          TParams,
          TShared
        >)
      : loader,
  );
}
