/* eslint-disable graphile-export/export-instances */
import chalk from "chalk";
import type { __ListTransformStep, GrafastValuesList } from "grafast";
import {
  __ValueStep,
  arraysMatch,
  constant,
  exportAs,
  inspect,
  partitionByIndex,
  Step,
} from "grafast";
import type { SQL } from "pg-sql2";
import sql from "pg-sql2";

import type {
  PgCodecAttribute,
  PgCodecAttributes,
  PgCodecAttributeVia,
  PgCodecJSDatatype,
} from "./codecs.ts";
import { TYPES } from "./codecs.ts";
import type {
  PgExecutor,
  PgExecutorContext,
  PgExecutorInput,
  PgExecutorOptions,
} from "./executor.ts";
import type {
  Expand,
  GetPgCodecAttributes,
  GetPgRegistryCodecRelations,
  GetPgRegistryCodecs,
  PgCodec,
  PgCodecRelation,
  PgCodecRelationConfig,
  PgCodecWithAttributes,
  PgRefDefinition,
  PgRegistry,
  PgRegistryConfig,
  PgTypedStep,
  PlanByUniques,
} from "./interfaces.ts";
import type { PgClassExpressionStep } from "./steps/pgClassExpression.ts";
import type {
  PgSelectArgumentDigest,
  PgSelectArgumentSpec,
  PgSelectIdentifierSpec,
  PgSelectMode,
  PgSelectStep,
} from "./steps/pgSelect.ts";
import { pgSelect } from "./steps/pgSelect.ts";
import type {
  PgSelectSinglePlanOptions,
  PgSelectSingleStep,
} from "./steps/pgSelectSingle.ts";

export function EXPORTABLE<T, TScope extends readonly any[]>(
  factory: (...args: TScope) => T,
  args: readonly [...TScope],
  nameHint?: string,
): T {
  const forbiddenIndex = args.findIndex(isForbidden);
  if (forbiddenIndex >= 0) {
    throw new Error(
      `${nameHint ?? "Anonymous"} EXPORTABLE call's args[${forbiddenIndex}] is not allowed to be exported.`,
    );
  }
  const fn: T = factory(...args);
  if (
    ((typeof fn === "object" && fn !== null) || typeof fn === "function") &&
    !("$exporter$factory" in fn)
  ) {
    Object.defineProperties(fn, {
      $exporter$args: { value: args },
      $exporter$factory: { value: factory },
      $exporter$name: { writable: true, value: nameHint },
    });
  }
  return fn;
}

export function isForbidden(thing: unknown): thing is { $$export: false } {
  return (
    (typeof thing === "object" || typeof thing === "function") &&
    thing !== null &&
    "$$export" in thing &&
    thing.$$export === false
  );
}

/** @deprecated Use DataplanPg.PgResourceUniqueExtensions instead */
export type PgResourceUniqueExtensions = DataplanPg.PgResourceUniqueExtensions;

/** @deprecated Use DataplanPg.PgResourceExtensions instead */
export type PgResourceExtensions = DataplanPg.PgResourceExtensions;

/** @deprecated Use DataplanPg.PgResourceParameterExtensions instead */
export type PgResourceParameterExtensions =
  DataplanPg.PgResourceParameterExtensions;

/**
 * If this is a functional (rather than static) resource, this describes one of
 * the parameters it accepts.
 */
export interface PgResourceParameter<
  TName extends string | null = string | null,
  TCodec extends PgCodec = PgCodec,
  TNotNull extends boolean | undefined = boolean | undefined,
  TOptional extends boolean | undefined = boolean | undefined,
> {
  /**
   * Name of the parameter, if null then we must use positional rather than
   * named arguments
   */
  name: TName;
  /** Description of the parameter. */
  description?: string;
  /**
   * The type of this parameter
   */
  codec: TCodec;
  /**
   * If true, then this parameter may be omitted, otherwise it must be supplied.
   *
   * NOTE: by default in Postgres all parameters are required unless they have
   * defaults, therefore `optional: true` is the "odd one out", rather than
   * using `required: false`.
   */
  optional?: TOptional;
  /**
   * If true and the parameter is supplied, then the parameter must not be
   * null.
   */
  notNull?: TNotNull;
  extensions?: DataplanPg.PgResourceParameterExtensions;
}

// For the .execute method
export type PgResourceExecuteArguments<
  TParameters extends readonly PgResourceParameter[] | undefined =
    | readonly PgResourceParameter[]
    | undefined,
> = TParameters extends undefined
  ? never
  : {
      [Index in keyof TParameters]: TParameters[Index] extends PgResourceParameter<
        infer UName,
        infer UCodec,
        infer UNotNull,
        any
      >
        ? {
            step:
              | PgTypedStep<UCodec>
              | Step<
                  | PgCodecJSDatatype<UCodec>
                  | (UNotNull extends true ? null : never)
                >;
            name?: UName;
          }
        : never;
    }[keyof TParameters & number][];

type PgResourceParameterStep<
  TCodec extends PgCodec<any, any, any, any, any, any, any>,
  TNotNull extends boolean | undefined,
> = Step<PgCodecJSDatatype<TCodec> | (TNotNull extends true ? never : null)>;

type PgResourceExecutePositionalArgumentsFromTuple<
  TParameters extends readonly PgResourceParameter[],
> = TParameters extends readonly [
  infer UHead extends PgResourceParameter<any, any, any, any>,
  ...infer UTail extends readonly PgResourceParameter<any, any, any, any>[],
]
  ? UHead extends PgResourceParameter<
      any,
      infer UCodec,
      infer UNotNull,
      infer UOptional
    >
    ? UOptional extends true
      ? [
          PgResourceParameterStep<UCodec, UNotNull>?,
          ...PgResourceExecutePositionalArgumentsFromTuple<UTail>,
        ]
      : [
          PgResourceParameterStep<UCodec, UNotNull>,
          ...PgResourceExecutePositionalArgumentsFromTuple<UTail>,
        ]
    : never
  : readonly [];

// For .executePositional
export type PgResourceExecutePositionalArguments<
  TParameters extends readonly PgResourceParameter[] | undefined,
> = TParameters extends undefined
  ? never
  : PgResourceExecutePositionalArgumentsFromTuple<
      Exclude<TParameters, undefined>
    >;

// For .executeNamed
export type PgResourceExecuteNamedArguments<
  TParameters extends readonly PgResourceParameter[] | undefined,
> = TParameters extends readonly PgResourceParameter[]
  ? {
      // Required params
      [TParameter in TParameters[number] as TParameter["optional"] extends true
        ? never
        : Extract<
            TParameter["name"],
            string
          >]: TParameter extends PgResourceParameter<
        any,
        infer UCodec,
        infer UNotNull,
        any
      >
        ? PgResourceParameterStep<UCodec, UNotNull>
        : never;
    } & {
      // Optional params
      [TParameter in TParameters[number] as TParameter["optional"] extends true
        ? Extract<TParameter["name"], string>
        : never]?: TParameter extends PgResourceParameter<
        any,
        infer UCodec,
        infer UNotNull,
        any
      >
        ? PgResourceParameterStep<UCodec, UNotNull>
        : never;
    }
  : never;

/**
 * A list of lists produced by a function returning `setof composite[]`.
 *
 * @experimental
 */
type PgPartitionedSelectStep<
  TResource extends PgResource<any, any, any, any, any, any, any>,
> = __ListTransformStep<PgSelectStep<TResource>, Step, unknown[][], Step>;

export type PgResourceExecuteResult<
  TResource extends PgResource<any, any, any, any, any, any, any>,
> =
  TResource extends PgResource<
    any,
    any,
    any,
    any,
    infer TIsUnique,
    infer TSqlPartitionByIndex,
    any
  >
    ? boolean extends TIsUnique
      ? Step<unknown>
      : TIsUnique extends true
        ? PgSelectSingleStep<TResource>
        : TSqlPartitionByIndex extends SQL
          ? PgPartitionedSelectStep<TResource>
          : TSqlPartitionByIndex extends null
            ? PgSelectStep<TResource>
            : Step<unknown>
    : never;

/**
 * Description of a unique constraint on a PgResource.
 */
export interface PgResourceUnique<
  TAttributes extends PgCodecAttributes = PgCodecAttributes,
  TUniqueAttributes extends ReadonlyArray<
    keyof TAttributes & string
  > = ReadonlyArray<keyof TAttributes & string>,
> {
  /**
   * The attributes that are unique
   */
  attributes: TUniqueAttributes;
  /**
   * If this is true, this represents the "primary key" of the resource.
   */
  isPrimary?: boolean;
  /** The entire key uniquely identifies a row, including null values. Implied by isPrimary. */
  isIdentifier?: boolean;
  description?: string;
  /**
   * Space for you to add your own metadata
   */
  extensions?: DataplanPg.PgResourceUniqueExtensions;
}

/**
 * Returns whether this unique identifies a row when nulls compare as equal.
 * A primary key always qualifies. For other keys, an explicit `isIdentifier`
 * takes precedence over inference from the codec's attributes.
 */
export function isIdentifierUnique(
  codec: PgCodec,
  unique: PgResourceUnique,
): boolean {
  return (
    unique.isPrimary === true ||
    (unique.isIdentifier ?? getKeyNullability(codec, unique) === "notNull")
  );
}

function getKeyNullability(
  codec: PgCodec,
  unique: PgResourceUnique,
): "notNull" | "domain" | "nullable" {
  let hasDomain = false;
  for (const name of unique.attributes) {
    const attribute = codec.attributes?.[name];
    if (attribute?.notNull !== true && attribute?.codec.notNull !== true) {
      return "nullable";
    }
    // attribute.notNull can come from a NOT NULL domain, which still allows
    // a stored null unless the column itself is declared NOT NULL.
    // Domains over arrays have no domainOfCodec.
    if (
      attribute.codec.domainOfCodec != null ||
      attribute.codec.notNull === true
    ) {
      hasDomain = true;
    }
  }
  return hasDomain ? "domain" : "notNull";
}

type IdentifierResource = Pick<PgResource, "codec" | "uniques">;

const strictIdentifierCache = new WeakMap<
  IdentifierResource,
  PgResourceUnique | null
>();
const looseIdentifierCache = new WeakMap<
  IdentifierResource,
  PgResourceUnique | null
>();

/**
 * Prefers the primary key, then identifiers with all non-null columns, then
 * other identifiers. Ties follow the order of `resource.uniques`.
 *
 * @param strict - If no identifier exists, the default (`true`) returns
 * `undefined`. Pass `false` to also consider keys that rely on a NOT NULL
 * domain, then fall back to `resource.uniques[0]`. Multiple rows can share
 * either kind of fallback key when it contains nulls.
 */
export function getIdentifierUnique(
  resource: IdentifierResource,
  strict = true,
): PgResourceUnique | undefined {
  let identifier = strictIdentifierCache.get(resource);
  if (identifier === undefined) {
    const { uniques, codec } = resource;
    identifier = null;
    let nullableIdentifier: PgResourceUnique | null = null;
    let domainKey: PgResourceUnique | null = null;
    for (const unique of uniques) {
      if (unique.isPrimary) {
        identifier = unique;
        break;
      }
      if (identifier !== null || unique.isIdentifier === false) {
        continue;
      }
      const nullability = getKeyNullability(codec, unique);
      if (nullability === "notNull") {
        identifier = unique;
      } else if (unique.isIdentifier === true) {
        nullableIdentifier ??= unique;
      } else if (nullability === "domain") {
        domainKey ??= unique;
      }
    }
    identifier ??= nullableIdentifier;
    strictIdentifierCache.set(resource, identifier);
    if (identifier === null) {
      looseIdentifierCache.set(resource, domainKey ?? uniques[0] ?? null);
    }
  }
  if (identifier !== null || strict) return identifier ?? undefined;
  return looseIdentifierCache.get(resource) ?? undefined;
}

export interface PgCodecRefPathEntry {
  relationName: string;
  // Could add conditions here
}

export type PgCodecRefPath = PgCodecRefPathEntry[];
/** @deprecated Use DataplanPg.PgCodecRefExtensions instead */
export type PgCodecRefExtensions = DataplanPg.PgCodecRefExtensions;

export interface PgCodecRef {
  definition: PgRefDefinition;
  paths: Array<PgCodecRefPath>;
  description?: string;
  extensions?: DataplanPg.PgCodecRefExtensions;
}

export interface PgCodecRefs {
  [refName: string]: PgCodecRef;
}

/**
 * Configuration options for your PgResource
 */
export interface PgResourceOptions<
  TName extends string = string,
  TCodec extends PgCodec = PgCodec,
  TUniques extends ReadonlyArray<
    PgResourceUnique<GetPgCodecAttributes<TCodec>>
  > = ReadonlyArray<PgResourceUnique<GetPgCodecAttributes<TCodec>>>,
  TParameters extends readonly PgResourceParameter[] | undefined =
    | readonly PgResourceParameter[]
    | undefined,
  TIsUnique extends boolean = boolean,
  TSqlPartitionByIndex extends SQL | null = SQL | null,
> {
  /**
   * The associated codec for this resource
   */
  codec: TCodec;
  /**
   * The PgExecutor to use when servicing this resource; different executors can
   * have different caching rules. A plan that uses one executor cannot be
   * inlined into a plan for a different executor.
   */
  executor: PgExecutor;

  // TODO: auth should also apply to insert, update and delete, maybe via insertAuth, updateAuth, etc
  selectAuth?:
    | ((
        $step: PgSelectStep<PgResource<any, any, any, any, any, any, any>>,
      ) => void)
    | null;

  /** A nickname for this resource. Doesn't need to be unique (but should be). Used for making the SQL query and debug messages easier to understand */
  name: TName;
  identifier?: string;
  /** The SQL for the `FROM`clause (without any aliasing). If this is a subquery, don't forget to wrap it in parens. */
  from: TParameters extends readonly PgResourceParameter[]
    ? (...args: PgSelectArgumentDigest[]) => SQL
    : SQL;
  uniques?: TUniques;
  extensions?: DataplanPg.PgResourceExtensions;
  parameters?: TParameters;
  description?: string;
  /**
   * Set true if this resource will only return at most one record - this is
   * generally only useful for PostgreSQL function resources, in which case you
   * should set it false if the function `returns setof` and true otherwise.
   */
  isUnique?: TIsUnique;
  sqlPartitionByIndex?: TSqlPartitionByIndex;
  isMutation?: boolean;
  hasImplicitOrder?: boolean;
  /**
   * If true, this indicates that this was originally a list (array) and thus
   * should be treated as having a predetermined and reasonable length rather
   * than being unbounded. It's just a hint to schema generation, it doesn't
   * affect planning.
   */
  isList?: boolean;

  /**
   * "Virtual" resources cannot be selected from/inserted to/etc, they're
   * normally used to generate other resources that are _not_ virtual.
   */
  isVirtual?: boolean;
}

export interface PgFunctionResourceOptions<
  TNewName extends string = string,
  TCodec extends PgCodec = PgCodec,
  TUniques extends ReadonlyArray<
    PgResourceUnique<GetPgCodecAttributes<TCodec>>
  > = ReadonlyArray<PgResourceUnique<GetPgCodecAttributes<TCodec>>>,
  TNewParameters extends
    readonly PgResourceParameter[] = readonly PgResourceParameter[],
  TReturnsSetof extends boolean = boolean,
  TReturnsArray extends boolean = boolean,
> {
  name: TNewName;
  identifier?: string;
  from: (...args: PgSelectArgumentDigest[]) => SQL;
  parameters: TNewParameters;
  returnsSetof: TReturnsSetof;
  returnsArray?: TReturnsArray;
  uniques?: TUniques;
  extensions?: DataplanPg.PgResourceExtensions;
  isMutation?: boolean;
  hasImplicitOrder?: boolean;
  selectAuth?:
    | ((
        $step: PgSelectStep<PgResource<any, any, any, any, any, any, any>>,
      ) => void)
    | null;
  description?: string;
}

type PgFunctionResourceIsUnique<
  TReturnsSetof extends boolean,
  TReturnsArray extends boolean,
> = TReturnsSetof extends true
  ? false
  : TReturnsArray extends true
    ? false
    : true;

type PgFunctionResourceSqlPartitionByIndex<
  TReturnsSetof extends boolean,
  TReturnsArray extends boolean,
> = TReturnsSetof extends true
  ? TReturnsArray extends true
    ? SQL
    : null
  : null;

/**
 * PgResource represents any resource of SELECT-able data in Postgres: tables,
 * views, functions, etc.
 */
export class PgResource<
  TName extends string = string,
  TCodec extends PgCodec = PgCodec,
  TUniques extends ReadonlyArray<
    PgResourceUnique<GetPgCodecAttributes<TCodec>>
  > = ReadonlyArray<PgResourceUnique<GetPgCodecAttributes<TCodec>>>,
  TParameters extends readonly PgResourceParameter[] | undefined =
    | readonly PgResourceParameter[]
    | undefined,
  TIsUnique extends boolean = boolean,
  TSqlPartitionByIndex extends SQL | null = SQL | null,
  TRegistry extends PgRegistry<any, any, any, any> = PgRegistry<
    any,
    any,
    any,
    any
  >,
> {
  public readonly registry: TRegistry;
  public readonly codec: TCodec;
  public readonly executor: PgExecutor;
  public readonly name: TName;
  public readonly identifier: string;
  public readonly from: SQL | ((...args: PgSelectArgumentDigest[]) => SQL);
  public readonly uniques: TUniques;
  private selectAuth?:
    | ((
        $step: PgSelectStep<PgResource<any, any, any, any, any, any, any>>,
      ) => void)
    | null;

  // TODO: make a public interface for this information
  /**
   * If present, implies that the resource represents a `setof composite[]` (i.e.
   * an array of arrays) - and thus is not appropriate to use for GraphQL
   * Cursor Connections.
   *
   * @experimental
   */
  public sqlPartitionByIndex: TSqlPartitionByIndex | null = null;

  public readonly parameters: TParameters;
  /** @internal */
  private parameterByName: {
    [name: string]: Exclude<TParameters, undefined>[number];
  };
  public readonly description: string | undefined;
  public readonly isUnique: TIsUnique;
  public readonly isMutation: boolean;
  public readonly hasImplicitOrder: boolean;
  /**
   * If true, this indicates that this was originally a list (array) and thus
   * should be treated as having a predetermined and reasonable length rather
   * than being unbounded. It's just a hint to schema generation, it doesn't
   * affect planning.
   */
  public readonly isList: boolean;

  /**
   * "Virtual" resources cannot be selected from/inserted to/etc, they're
   * normally used to generate other resources that are _not_ virtual.
   */
  public readonly isVirtual: boolean;

  public extensions: Partial<DataplanPg.PgResourceExtensions> | undefined;

  /**
   * @param registry - the resource registry to register this resource against
   * @param options - configuration for this resource
   */
  constructor(
    registry: TRegistry,
    options: PgResourceOptions<
      TName,
      TCodec,
      TUniques,
      TParameters,
      TIsUnique,
      TSqlPartitionByIndex
    >,
  ) {
    const {
      codec,
      executor,
      name,
      identifier,
      from,
      uniques,
      extensions,
      parameters,
      description,
      isUnique,
      sqlPartitionByIndex,
      isMutation,
      hasImplicitOrder,
      selectAuth,
      isList,
      isVirtual,
    } = options;
    this.registry = registry;
    this.extensions = extensions;
    this.codec = codec;
    this.executor = executor;
    this.name = name;
    this.identifier = identifier ?? name;
    this.from = from;
    this.uniques = uniques ?? ([] as never);
    {
      this.parameters = parameters as TParameters;
      this.parameterByName = Object.create(null);
      if (parameters) {
        for (const param of parameters) {
          if (param.name) {
            if (this.parameterByName[param.name]) {
              throw new Error(
                `Two parameters cannot have the same name '${param.name}'`,
              );
            }
            this.parameterByName[param.name] = param;
          }
        }
      }
    }
    this.description = description;
    this.isUnique = !!isUnique as TIsUnique;
    this.sqlPartitionByIndex = (sqlPartitionByIndex ??
      null) as TSqlPartitionByIndex | null;
    this.isMutation = !!isMutation;
    this.hasImplicitOrder = hasImplicitOrder ?? false;
    this.isList = !!isList;
    this.isVirtual = isVirtual ?? false;
    this.selectAuth = selectAuth;
    // parameters is null iff from is not a function
    const sourceIsFunction = typeof this.from === "function";
    if (this.parameters == null && sourceIsFunction) {
      throw new Error(
        `Resource ${this} is invalid - it's a function but without a parameters array. If the function accepts no parameters please pass an empty array.`,
      );
    }
    if (this.parameters != null && !sourceIsFunction) {
      throw new Error(
        `Resource ${this} is invalid - parameters can only be specified when the resource is a function.`,
      );
    }

    if (this.codec.arrayOfCodec?.attributes) {
      throw new Error(
        `Resource ${this} is invalid - creating a resource that returns an array of a composite type is forbidden; please \`unnest\` the array.`,
      );
    }

    if (this.isUnique && this.sqlPartitionByIndex) {
      throw new Error(
        `Resource ${this} is invalid - cannot be unique and also partitionable`,
      );
    }
  }

  /**
   * Often you can access table records from a table directly but also from a
   * view or materialized view.  This method makes it convenient to construct
   * multiple datasources that all represent the same underlying table
   * type/relations/etc.
   */
  static alternativeResourceOptions<
    TCodec extends PgCodec,
    const TNewUniques extends ReadonlyArray<
      PgResourceUnique<GetPgCodecAttributes<TCodec>>
    >,
    const TNewName extends string,
  >(
    baseOptions: PgResourceOptions<any, TCodec, any, undefined>,
    overrideOptions: {
      name: TNewName;
      identifier?: string;
      from: SQL;
      uniques?: TNewUniques;
      extensions?: DataplanPg.PgResourceExtensions;
    },
  ): PgResourceOptions<TNewName, TCodec, TNewUniques, undefined> {
    const { name, identifier, from, uniques, extensions } = overrideOptions;
    const { codec, executor, selectAuth } = baseOptions;
    return {
      codec,
      executor,
      name,
      identifier,
      from,
      uniques,
      parameters: undefined,
      extensions,
      selectAuth,
    };
  }

  /**
   * Often you can access table records from a table directly but also from a
   * number of functions. This method makes it convenient to construct multiple
   * datasources that all represent the same underlying table
   * type/relations/etc but pull their rows from functions.
   */
  static functionResourceOptions<
    TCodec extends PgCodec,
    const TNewParameters extends readonly PgResourceParameter[],
    const TNewUniques extends ReadonlyArray<
      PgResourceUnique<GetPgCodecAttributes<TCodec>>
    >,
    const TNewName extends string,
    const TReturnsSetof extends boolean,
    const TReturnsArray extends boolean,
  >(
    baseOptions: Pick<
      PgResourceOptions<any, TCodec, any, any>,
      "codec" | "executor" | "selectAuth"
    >,
    overrideOptions: PgFunctionResourceOptions<
      TNewName,
      TCodec,
      TNewUniques,
      TNewParameters,
      TReturnsSetof,
      TReturnsArray
    >,
  ): PgResourceOptions<
    TNewName,
    TCodec,
    TNewUniques,
    TNewParameters,
    PgFunctionResourceIsUnique<TReturnsSetof, TReturnsArray>,
    PgFunctionResourceSqlPartitionByIndex<TReturnsSetof, TReturnsArray>
  > {
    const { codec, executor, selectAuth: originalSelectAuth } = baseOptions;
    const {
      name,
      identifier,
      from: fnFrom,
      parameters,
      returnsSetof,
      returnsArray = false,
      uniques,
      extensions,
      isMutation,
      hasImplicitOrder,
      selectAuth: overrideSelectAuth,
      description,
    } = overrideOptions;
    const selectAuth =
      overrideSelectAuth === null
        ? null
        : (overrideSelectAuth ?? originalSelectAuth);
    if (!returnsArray) {
      // This is the easy case
      return {
        codec,
        executor,
        name,
        identifier,
        from: fnFrom as any,
        uniques,
        parameters,
        extensions,
        isUnique: !returnsSetof,
        isMutation: Boolean(isMutation),
        hasImplicitOrder,
        selectAuth,
        description,
      } as PgResourceOptions<
        TNewName,
        TCodec,
        TNewUniques,
        TNewParameters,
        PgFunctionResourceIsUnique<TReturnsSetof, TReturnsArray>,
        PgFunctionResourceSqlPartitionByIndex<TReturnsSetof, TReturnsArray>
      >;
    } else if (!returnsSetof) {
      // This is a `composite[]` function; convert it to a `setof composite` function:
      const from = EXPORTABLE(
        (fnFrom, sql) =>
          (...args: PgSelectArgumentDigest[]) =>
            sql`unnest(${fnFrom(...args)})`,
        [fnFrom, sql],
        `${name}_from`,
      );
      return {
        codec,
        executor,
        name,
        identifier,
        from: from as any,
        uniques,
        parameters,
        extensions,
        isUnique: false, // set now, not unique
        isMutation: Boolean(isMutation),
        hasImplicitOrder,
        selectAuth,
        isList: true,
        description,
      } as PgResourceOptions<
        TNewName,
        TCodec,
        TNewUniques,
        TNewParameters,
        PgFunctionResourceIsUnique<TReturnsSetof, TReturnsArray>,
        PgFunctionResourceSqlPartitionByIndex<TReturnsSetof, TReturnsArray>
      >;
    } else {
      // This is a `setof composite[]` function; convert it to `setof composite` and indicate that we should partition it.
      const sqlTmp = sql.identifier(Symbol(`${name}_tmp`));
      const sqlPartitionByIndex = sql.identifier(Symbol(`${name}_idx`));
      const from = EXPORTABLE(
        (fnFrom, sql, sqlPartitionByIndex, sqlTmp) =>
          (...args: PgSelectArgumentDigest[]) =>
            sql`${fnFrom(
              ...args,
            )} with ordinality as ${sqlTmp} (arr, ${sqlPartitionByIndex}) cross join lateral unnest (${sqlTmp}.arr)`,
        [fnFrom, sql, sqlPartitionByIndex, sqlTmp],
        `${name}_from`,
      );
      return {
        codec,
        executor,
        name,
        identifier,
        from: from as any,
        uniques,
        parameters,
        extensions,
        isUnique: false, // set now, not unique
        sqlPartitionByIndex,
        isMutation: Boolean(isMutation),
        hasImplicitOrder,
        selectAuth,
        description,
      } as PgResourceOptions<
        TNewName,
        TCodec,
        TNewUniques,
        TNewParameters,
        PgFunctionResourceIsUnique<TReturnsSetof, TReturnsArray>,
        PgFunctionResourceSqlPartitionByIndex<TReturnsSetof, TReturnsArray>
      >;
    }
  }

  public toString(): string {
    return chalk.bold.blue(`PgResource(${this.name})`);
  }

  public getRelations(): GetPgRegistryCodecRelations<TRegistry, TCodec> {
    return (this.registry.pgRelations[this.codec.name] ??
      Object.create(null)) as any;
  }

  public getRelation<
    TRelationName extends keyof GetPgRegistryCodecRelations<TRegistry, TCodec>,
  >(
    name: TRelationName,
  ): GetPgRegistryCodecRelations<TRegistry, TCodec>[TRelationName] {
    return this.getRelations()[name];
  }

  public resolveVia(
    via: PgCodecAttributeVia,
    attr: string,
  ): {
    relationName: string;
    attributeName: string;
    relation: PgCodecRelation;
    attribute: PgCodecAttribute;
  } {
    if (!via) {
      throw new Error("No via to resolve");
    }
    const relationName = typeof via === "string" ? via : via.relation;
    const attributeName = typeof via === "string" ? attr : via.attribute;

    // Check
    const relation = this.getRelation(
      relationName,
    ) as unknown as PgCodecRelation;
    if (!relation) {
      throw new Error(`Unknown relation '${relationName}' in ${this}`);
    }
    if (!relation.remoteResource.codec.attributes![attributeName]) {
      throw new Error(
        `${this} relation '${relationName}' does not have attribute '${attributeName}'`,
      );
    }
    const attribute = relation.remoteResource.codec.attributes![attributeName];
    return {
      relationName,
      attributeName,
      relation,
      attribute,
    };
  }

  // PERF: this needs optimization.
  public getReciprocal<
    TOtherCodec extends GetPgRegistryCodecs<TRegistry>,
    TOtherRelationName extends keyof GetPgRegistryCodecRelations<
      TRegistry,
      TOtherCodec
    >,
  >(
    otherCodec: TOtherCodec,
    otherRelationName: TOtherRelationName,
  ):
    | [
        relationName: keyof GetPgRegistryCodecRelations<TRegistry, TCodec>,
        relation: GetPgRegistryCodecRelations<
          TRegistry,
          TCodec
        >[keyof GetPgRegistryCodecRelations<TRegistry, TCodec>],
      ]
    | null {
    if (this.parameters) {
      throw new Error(
        ".getReciprocal() cannot be used with functional resources; please use .execute()",
      );
    }
    const otherRelation =
      this.registry.pgRelations[otherCodec.name]?.[otherRelationName];
    const relations = this.getRelations() as unknown as Record<
      string,
      PgCodecRelation
    >;
    const reciprocal = Object.entries(relations).find(
      ([_relationName, relation]) => {
        if (relation.remoteResource.codec !== otherCodec) {
          return false;
        }
        if (
          !arraysMatch(relation.localAttributes, otherRelation.remoteAttributes)
        ) {
          return false;
        }
        if (
          !arraysMatch(relation.remoteAttributes, otherRelation.localAttributes)
        ) {
          return false;
        }
        return true;
      },
    );
    return (reciprocal as [any, any]) || null;
  }

  public get(
    spec: PlanByUniques<GetPgCodecAttributes<TCodec>, TUniques>,
    // This is internal, it's an optimisation we can use but you shouldn't.
    _internalOptionsDoNotPass?: PgSelectSinglePlanOptions,
  ): GetPgCodecAttributes<TCodec> extends PgCodecAttributes
    ? PgSelectSingleStep<this, null>
    : PgClassExpressionStep<TCodec, this, null> {
    if (this.parameters) {
      throw new Error(
        ".get() cannot be used with functional resources; please use .execute()",
      );
    }
    if (!spec) {
      throw new Error(`Cannot ${this}.get without a valid spec`);
    }
    const keys = Object.keys(spec) as ReadonlyArray<string> as ReadonlyArray<
      keyof GetPgCodecAttributes<TCodec>
    >;
    if (
      !this.uniques.some((uniq) =>
        uniq.attributes.every((key) => keys.includes(key as any)),
      )
    ) {
      throw new Error(
        `Attempted to call ${this}.get({${keys.join(
          ", ",
        )}}) at child field (TODO: which one?) but that combination of attributes is not unique (uniques: ${JSON.stringify(
          this.uniques,
        )}). Did you mean to call .find() instead? See https://err.red/grgnu`,
      );
    }
    return this.find(spec).single(_internalOptionsDoNotPass) as any;
  }

  public find(
    spec: {
      [key in keyof GetPgCodecAttributes<TCodec>]?:
        | Step<
            | PgCodecJSDatatype<GetPgCodecAttributes<TCodec>[key]["codec"]>
            | null
            | undefined
          >
        // Allow explicit constants but only if they are simple
        | (PgCodecJSDatatype<GetPgCodecAttributes<TCodec>[key]["codec"]> &
            (string | number | boolean));
    } = Object.create(null),
  ): PgSelectStep<this> {
    if (this.parameters) {
      throw new Error(
        ".get() cannot be used with functional resources; please use .execute()",
      );
    }
    if (!this.codec.attributes) {
      throw new Error("Cannot call find if there's no attributes");
    }
    const attributes = this.codec.attributes as NonNullable<
      GetPgCodecAttributes<TCodec>
    >;
    const keys = Object.keys(spec); /* as Array<keyof typeof attributes>*/
    const invalidKeys = keys.filter((key) => attributes[key] == null);
    if (invalidKeys.length > 0) {
      throw new Error(
        `Attempted to call ${this}.get({${keys.join(
          ", ",
        )}}) but that request included attributes that we don't know about: '${invalidKeys.join(
          "', '",
        )}'`,
      );
    }

    const identifiers = keys.map((key): PgSelectIdentifierSpec => {
      const attribute = attributes[key];
      if ("via" in attribute && attribute.via) {
        throw new Error(
          `Attribute '${String(
            key,
          )}' is defined with a 'via' and thus cannot be used as an identifier for '.find()' or '.get()' calls (requested keys: '${keys.join(
            "', '",
          )}').`,
        );
      }
      const { codec } = attribute;
      const stepOrConstant = spec[key];
      if (stepOrConstant == undefined) {
        throw new Error(
          `Attempted to call ${this}.find({${keys.join(
            ", ",
          )}}) but failed to provide a plan for '${String(key)}'`,
        );
      }
      return {
        step:
          stepOrConstant instanceof Step
            ? stepOrConstant
            : constant(
                stepOrConstant,
                true /* I suppose we had better assume this is sensitive */,
              ),
        codec,
        matches: (alias: SQL) =>
          typeof attribute.expression === "function"
            ? attribute.expression(alias)
            : sql`${alias}.${sql.identifier(key as string)}`,
      };
    });
    return pgSelect({ resource: this, identifiers });
  }

  /** Use `executePositional` or `executeNamed` for stronger types and more ergonomic format */
  execute(
    args: PgResourceExecuteArguments<TParameters> = [] as unknown as PgResourceExecuteArguments<TParameters>,
    mode: PgSelectMode = this.isMutation ? "mutation" : "normal",
  ): PgResourceExecuteResult<this> {
    if (!this.parameters) {
      throw new Error(`This resource has no parameters, so cannot execute`);
    }
    const params = this.parameters;
    let namedOnly = false;
    const resolvedArgs: PgSelectArgumentSpec[] = args.map((arg, i) => {
      const { name, ...rest } = arg;
      if (name != null) {
        if (name !== params[i].name) {
          namedOnly = true;
        }
        const param = this.parameterByName[name];
        if (!param) {
          throw new Error(`No parameter named '${name}' exists`);
        }
        const pgCodec = param.codec;
        return {
          ...rest,
          name,
          pgCodec,
        };
      } else {
        const pgCodec = params[i].codec;
        if (namedOnly) {
          throw new Error(
            `Argument at index ${i} doesn't use a name, but the previous argument does; positional arguments cannot come after named arguments`,
          );
        }
        return {
          ...rest,
          pgCodec,
        };
      }
    });
    const $select = pgSelect({
      resource: this,
      identifiers: [],
      args: resolvedArgs,
      mode,
    });
    if (this.isUnique) {
      return $select.single() as unknown as PgResourceExecuteResult<this>;
    }
    const sqlPartitionByIndex = this.sqlPartitionByIndex;
    if (sqlPartitionByIndex) {
      // We're a setof array of composite type function, e.g. `setof users[]`, so we need to reconstitute the plan.
      return partitionByIndex(
        $select,
        ($row) =>
          ($row as PgSelectSingleStep<any>).select(
            sqlPartitionByIndex,
            TYPES.int,
            true,
          ),
        // Ordinality is 1-indexed but we want a 0-indexed number
        1,
      ) as unknown as PgResourceExecuteResult<this>;
    } else {
      return $select as unknown as PgResourceExecuteResult<this>;
    }
  }

  executePositional(
    ...steps: PgResourceExecutePositionalArguments<TParameters>
  ): PgResourceExecuteResult<this> {
    if (!this.parameters) {
      throw new Error(
        `This resource has no parameters, so cannot executePositional`,
      );
    }
    const parameters = this.parameters;
    if (steps.length > parameters.length) {
      throw new Error(
        `${this}.executePositional() received ${steps.length} arguments, but this resource has only ${parameters.length} parameters`,
      );
    }
    return this.execute(
      steps.map((step) => ({
        step,
      })) as PgResourceExecuteArguments<TParameters>,
    );
  }

  executeNamed(
    namedSteps: PgResourceExecuteNamedArguments<TParameters>,
  ): PgResourceExecuteResult<this> {
    if (!this.parameters) {
      throw new Error(
        `This resource has no parameters, so cannot executeNamed`,
      );
    }
    return this.execute(
      Object.entries(namedSteps).map(([name, step]) => ({
        step,
        name,
      })) as PgResourceExecuteArguments<TParameters>,
    );
  }

  public applyAuthorizationChecksToPlan($step: PgSelectStep<this>): void {
    if (this.selectAuth) {
      this.selectAuth($step as any);
    }
    // e.g. $step.where(sql`user_id = ${me}`);
    return;
  }

  /**
   * @deprecated Please use `.executor.context()` instead - all resources for the
   * same executor must use the same context to allow for SQL inlining, unions,
   * etc.
   */
  public context(): Step<PgExecutorContext> {
    return this.executor.context();
  }

  /** @internal */
  public executeWithCache<TInput = any, TOutput = any>(
    values: GrafastValuesList<PgExecutorInput<TInput>>,
    options: PgExecutorOptions,
  ): Promise<{ values: GrafastValuesList<ReadonlyArray<TOutput>> }> {
    return this.executor.executeWithCache(values, options);
  }

  /** @internal */
  public executeWithoutCache<TInput = any, TOutput = any>(
    values: GrafastValuesList<PgExecutorInput<TInput>>,
    options: PgExecutorOptions,
  ): Promise<{ values: GrafastValuesList<ReadonlyArray<TOutput>> }> {
    return this.executor.executeWithoutCache(values, options);
  }

  /** @internal */
  public executeStream<TInput = any, TOutput = any>(
    values: GrafastValuesList<PgExecutorInput<TInput>>,
    options: PgExecutorOptions,
  ) {
    return this.executor.executeStream<TInput, TOutput>(values, options);
  }

  /**
   * Returns an SQL fragment that evaluates to `'true'` (string) if the row is
   * non-null and `'false'` or `null` otherwise.
   *
   * @see {@link PgCodec.notNullExpression}
   *
   * @internal
   */
  public getNullCheckExpression(alias: SQL): SQL | null {
    if (this.codec.notNullExpression) {
      // Use the user-provided check
      return this.codec.notNullExpression(alias);
    } else {
      // Every column in a primary key is non-nullable; so just see if one is null
      const pk = this.uniques.find((u) => u.isPrimary);
      const nonNullableAttribute =
        (this.codec.attributes
          ? Object.entries(this.codec.attributes).find(
              ([_attributeName, spec]) =>
                !spec.via && !spec.expression && spec.notNull,
            )?.[0]
          : null) ?? pk?.attributes[0];
      if (nonNullableAttribute) {
        const firstAttribute = sql`${alias}.${sql.identifier(
          nonNullableAttribute,
        )}`;
        return sql`(not (${firstAttribute} is null))::text`;
      } else {
        // Fallback

        // NOTE: we cannot use `is distinct from null` here because it's
        // commonly used for `select * from ((select my_table.composite).*)`
        // and the rows there _are_ distinct from null even if the underlying
        // data is not.

        return sql`(not (${alias} is null))::text`;
      }
    }
  }
}
exportAs("@dataplan/pg", PgResource, "PgResource");

export interface PgRegistryBuilder<
  TCodecs extends {
    [name in string]: PgCodec<
      name,
      PgCodecAttributes | undefined,
      any,
      any,
      any,
      any,
      any
    >;
  },
  TResources extends {
    [name in string]: PgResourceOptions<
      name,
      PgCodec,
      ReadonlyArray<PgResourceUnique<PgCodecAttributes>>,
      readonly PgResourceParameter[] | undefined
    >;
  },
  TRelations extends {
    [codecName in keyof TCodecs]?: {
      [relationName in string]: PgCodecRelationConfig<
        PgCodec<string, PgCodecAttributes, any, any, undefined, any, undefined>,
        PgResourceOptions<any, PgCodecWithAttributes, any, any>
      >;
    };
  },
  TExecutors extends {
    [name in string]: PgExecutor<any>;
  },
> {
  getRegistryConfig(): PgRegistryConfig<
    Expand<TCodecs>,
    Expand<TResources>,
    Expand<TRelations>,
    Expand<TExecutors>
  >;
  addExecutor<const TExecutor extends PgExecutor>(
    executor: TExecutor,
  ): PgRegistryBuilder<
    TCodecs,
    TResources,
    TRelations,
    TExecutors & {
      [name in TExecutor["name"]]: TExecutor;
    }
  >;
  addCodec<const TCodec extends PgCodec>(
    codec: TCodec,
  ): PgRegistryBuilder<
    TCodecs & {
      [name in TCodec["name"]]: TCodec;
    },
    TResources,
    TRelations,
    TExecutors
  >;

  addResource<const TResource extends PgResourceOptions<any, any, any, any>>(
    resource: TResource,
  ): PgRegistryBuilder<
    TCodecs & {
      [name in TResource["codec"]["name"]]: TResource["codec"];
    },
    TResources & {
      [name in TResource["name"]]: TResource;
    },
    TRelations,
    TExecutors
  >;

  addRelation<
    TCodec extends PgCodec,
    const TCodecRelationName extends string,
    const TRemoteResource extends PgResourceOptions<any, any, any, any>,
    const TCodecRelation extends Omit<
      PgCodecRelationConfig<TCodec, TRemoteResource>,
      "localCodec" | "remoteResourceOptions"
    >,
  >(
    codec: TCodec,
    relationName: TCodecRelationName,
    remoteResource: TRemoteResource,
    relation: TCodecRelation,
  ): PgRegistryBuilder<
    TCodecs,
    TResources,
    TRelations & {
      [codecName in TCodec["name"]]: {
        [relationName in TCodecRelationName]: TCodecRelation & {
          localCodec: TCodec;
          remoteResourceOptions: TRemoteResource;
        };
      };
    },
    TExecutors
  >;

  build(): PgRegistry<
    Expand<TCodecs>,
    Expand<TResources>,
    Expand<TRelations>,
    Expand<TExecutors>
  >;
}

export function makeRegistry<
  TCodecs extends {
    [name in string]: PgCodec<
      name,
      PgCodecAttributes | undefined,
      any,
      any,
      any,
      any,
      any
    >;
  },
  TResourceOptions extends {
    [name in string]: PgResourceOptions<
      name,
      PgCodec,
      ReadonlyArray<PgResourceUnique<PgCodecAttributes<any>>>,
      readonly PgResourceParameter[] | undefined
    >;
  },
  TRelations extends {
    [codecName in keyof TCodecs]?: {
      [relationName in string]: PgCodecRelationConfig<
        PgCodec<string, PgCodecAttributes, any, any, undefined, any, undefined>,
        PgResourceOptions<any, PgCodecWithAttributes, any, any>
      >;
    };
  },
  TExecutors extends {
    [name in string]: PgExecutor;
  },
>(
  config: PgRegistryConfig<TCodecs, TResourceOptions, TRelations, TExecutors>,
): PgRegistry<TCodecs, TResourceOptions, TRelations, TExecutors> {
  const registry: PgRegistry<
    TCodecs,
    TResourceOptions,
    TRelations,
    TExecutors
  > = {
    pgExecutors: Object.create(null) as any,
    pgCodecs: Object.create(null) as any,
    pgResources: Object.create(null) as any,
    pgRelations: Object.create(null) as any,
  };

  // Tell the system to read the built pgCodecs, pgResources, pgRelations from the registry
  Object.defineProperties(registry.pgExecutors, {
    $exporter$args: { value: [registry] },
    $exporter$factory: {
      value: (registry: PgRegistry<any, any, any, any>) => registry.pgExecutors,
    },
  });
  Object.defineProperties(registry.pgCodecs, {
    $exporter$args: { value: [registry] },
    $exporter$factory: {
      value: (registry: PgRegistry<any, any, any, any>) => registry.pgCodecs,
    },
  });
  Object.defineProperties(registry.pgResources, {
    $exporter$args: { value: [registry] },
    $exporter$factory: {
      value: (registry: PgRegistry<any, any, any, any>) => registry.pgResources,
    },
  });
  Object.defineProperties(registry.pgRelations, {
    $exporter$args: { value: [registry] },
    $exporter$factory: {
      value: (registry: PgRegistry<any, any, any, any>) => registry.pgRelations,
    },
  });

  let addExecutorForbidden = false;
  function addExecutor(executor: PgExecutor): PgExecutor {
    if (addExecutorForbidden) {
      throw new Error(`It's too late to call addExecutor now`);
    }
    const executorName = executor.name;
    if (registry.pgExecutors[executorName]) {
      if (registry.pgExecutors[executorName] !== executor) {
        console.dir({
          existing: registry.pgExecutors[executorName],
          new: executor,
        });
        throw new Error(
          `Executor named '${executorName}' is already registered; you cannot have two executors with the same name`,
        );
      }
      return executor;
    } else {
      // Custom spec, pin it back to the registry
      registry.pgExecutors[executorName as keyof TExecutors] = executor as any;

      if (!(executor as any).$$export && !(executor as any).$exporter$factory) {
        // Tell the system to read the built executor from the registry
        Object.defineProperties(executor, {
          $exporter$args: { value: [registry, executorName] },
          $exporter$factory: {
            value: (
              registry: PgRegistry<any, any, any, any>,
              executorName: string,
            ) => registry.pgExecutors[executorName],
          },
        });
      }

      return executor;
    }
  }

  let addCodecForbidden = false;
  function addCodec(codec: PgCodec): PgCodec {
    if (addCodecForbidden) {
      throw new Error(`It's too late to call addCodec now`);
    }
    const codecName = codec.name;
    if (registry.pgCodecs[codecName]) {
      if (registry.pgCodecs[codecName] !== codec) {
        console.dir({
          existing: registry.pgCodecs[codecName],
          new: codec,
        });
        throw new Error(
          `Codec named '${codecName}' is already registered; you cannot have two codecs with the same name`,
        );
      }
      return codec;
    } else if ((codec as any).$$export || (codec as any).$exporter$factory) {
      registry.pgCodecs[codecName as keyof TCodecs] = codec as any;
      return codec;
    } else {
      // Custom spec, pin it back to the registry
      registry.pgCodecs[codecName as keyof TCodecs] = codec as any;

      if (codec.attributes) {
        const prevCols = codec.attributes as PgCodecAttributes;
        for (const col of Object.values(prevCols)) {
          addCodec(col.codec);
        }
      }
      if (codec.arrayOfCodec) {
        addCodec(codec.arrayOfCodec);
      }
      if (codec.domainOfCodec) {
        addCodec(codec.domainOfCodec);
      }
      if (codec.rangeOfCodec) {
        addCodec(codec.rangeOfCodec);
      }
      if (codec.baseCodec) {
        addCodec(codec.baseCodec);
      }

      // Tell the system to read the built codec from the registry
      Object.defineProperties(codec, {
        $exporter$args: { value: [registry, codecName] },
        $exporter$factory: {
          value: (
            registry: PgRegistry<any, any, any, any>,
            codecName: string,
          ) => registry.pgCodecs[codecName],
        },
      });

      return codec;
    }
  }

  for (const [executorName, executor] of Object.entries(config.pgExecutors)) {
    if (executorName !== executor.name) {
      throw new Error(
        `Executor added to registry with wrong name; ${JSON.stringify(
          executorName,
        )} !== ${JSON.stringify(executor.name)}`,
      );
    }
    addExecutor(executor);
  }

  for (const [codecName, codec] of Object.entries(config.pgCodecs)) {
    if (codecName !== codec.name) {
      throw new Error(`Codec added to registry with wrong name`);
    }
    addCodec(codec);
  }

  for (const [resourceName, rawConfig] of Object.entries(
    config.pgResources,
  ) as [keyof TResourceOptions, PgResourceOptions<any, any, any, any>][]) {
    addExecutor(rawConfig.executor);
    addCodec(rawConfig.codec);
    rawConfig.parameters?.forEach((p: PgResourceParameter) =>
      addCodec(p.codec),
    );
    const resource = new PgResource(registry, rawConfig) as any;

    // This is the magic that breaks the circular reference: rather than
    // building PgResource via a factory we tell the system to just retrieve it
    // from the already build registry.
    Object.defineProperties(resource, {
      $exporter$args: { value: [registry, resourceName] },
      $exporter$factory: {
        value: (
          registry: PgRegistry<any, any, any, any>,
          resourceName: string,
        ) => registry.pgResources[resourceName],
      },
    });

    registry.pgResources[resourceName] = resource;
  }

  // Ensure all the relation codecs are also added
  for (const codecName of Object.keys(
    config.pgRelations,
  ) as (keyof typeof config.pgRelations)[]) {
    const relations = config.pgRelations[codecName];
    if (!relations) {
      continue;
    }
    for (const relationName of Object.keys(
      relations,
    ) as (keyof typeof relations)[]) {
      const relationConfig = relations![
        relationName
      ] as unknown as PgCodecRelationConfig;
      if (relationConfig) {
        addCodec(relationConfig.localCodec);
      }
    }
  }

  // DO NOT CALL addCodec BELOW HERE
  addCodecForbidden = true;
  addExecutorForbidden = true;

  /**
   * If the user uses a codec with attributes as a column type (or an array of
   * the codec is the column type, etc) then we need to have a resource for
   * processing this codec. So we add all table-like codecs here, then we
   * remove the ones that already have resources, then we build resources for the
   * remainder.
   */
  const tableLikeCodecsWithoutTableLikeResources = new Set<PgCodec>();
  const walkCodec = (
    codec: PgCodec,
    isAccessibleViaAttribute = false,
    seen = new Set<PgCodec>(),
  ) => {
    if (seen.has(codec)) {
      return;
    }
    seen.add(codec);
    if (
      isAccessibleViaAttribute &&
      codec.attributes &&
      codec.executor &&
      !codec.isAnonymous
    ) {
      tableLikeCodecsWithoutTableLikeResources.add(codec);
    }
    if (codec.attributes) {
      for (const col of Object.values(codec.attributes)) {
        if (isAccessibleViaAttribute) {
          walkCodec(col.codec, isAccessibleViaAttribute, seen);
        } else {
          walkCodec(col.codec, true, new Set());
        }
      }
    }
    if (codec.arrayOfCodec) {
      walkCodec(codec.arrayOfCodec, isAccessibleViaAttribute, seen);
    }
    if (codec.rangeOfCodec) {
      walkCodec(codec.rangeOfCodec, isAccessibleViaAttribute, seen);
    }
    if (codec.domainOfCodec) {
      walkCodec(codec.domainOfCodec, isAccessibleViaAttribute, seen);
    }
    if (codec.baseCodec) {
      walkCodec(codec.baseCodec, isAccessibleViaAttribute, seen);
    }
  };

  // Add table-like codecs used within attributes
  for (const codec of Object.values(registry.pgCodecs)) {
    walkCodec(codec);
  }

  // Remove from these those codecs that already have resources
  for (const resource of Object.values(registry.pgResources)) {
    if (!resource.parameters) {
      tableLikeCodecsWithoutTableLikeResources.delete(resource.codec);
    }
  }

  // Now add resources for the table-like codecs that don't have them already
  for (const codec of tableLikeCodecsWithoutTableLikeResources) {
    if (codec.executor) {
      const resourceName = `frmcdc_${codec.name}` as keyof TResourceOptions &
        string;
      const resource = new PgResource(registry, {
        name: resourceName,
        executor: codec.executor,
        from: sql`(select 1/0 /* codec-only resource; should not select directly */)`,
        codec,
        identifier: resourceName,
        isVirtual: true,
        extensions: {
          tags: {
            behavior: "-*",
          },
        },
      }) as any;

      Object.defineProperties(resource, {
        $exporter$args: { value: [registry, resourceName] },
        $exporter$factory: {
          value: (
            registry: PgRegistry<any, any, any, any>,
            resourceName: string,
          ) => registry.pgResources[resourceName],
        },
      });

      registry.pgResources[resourceName] = resource;
    }
  }

  for (const codecName of Object.keys(
    config.pgRelations,
  ) as (keyof typeof config.pgRelations)[]) {
    const relations = config.pgRelations[codecName];
    if (!relations) {
      continue;
    }

    const builtRelations = Object.create(null);

    // Tell the system to read the built relations from the registry
    Object.defineProperties(builtRelations, {
      $exporter$args: { value: [registry, codecName] },
      $exporter$factory: {
        value: (registry: PgRegistry<any, any, any, any>, codecName: string) =>
          registry.pgRelations[codecName],
      },
    });

    for (const relationName of Object.keys(
      relations,
    ) as (keyof typeof relations)[]) {
      const relationConfig = relations![
        relationName
      ] as unknown as PgCodecRelationConfig;
      if (!relationConfig) {
        continue;
      }
      const { localCodec, remoteResourceOptions, ...rest } = relationConfig;

      const builtRelation = {
        ...(rest as any),
        localCodec,
        remoteResource: registry.pgResources[remoteResourceOptions.name],
      } as PgCodecRelation;

      // Tell the system to read the built relation from the registry
      Object.defineProperties(builtRelation, {
        $exporter$args: { value: [registry, codecName, relationName] },
        $exporter$factory: {
          value: (
            registry: PgRegistry<any, any, any, any>,
            codecName: string,
            relationName: string,
          ) => registry.pgRelations[codecName][relationName],
        },
      });

      builtRelations[relationName] = builtRelation;
    }

    registry.pgRelations[codecName] = builtRelations;
  }

  validateRelations(registry);

  return registry;
}
exportAs("@dataplan/pg", makeRegistry, "makeRegistry");

function validateRelations(registry: PgRegistry<any, any, any, any>): void {
  // PERF: skip this if not isDev?

  const reg = registry as PgRegistry;

  for (const codec of Object.values(reg.pgCodecs)) {
    // Check that all the `via` and `identicalVia` match actual relations.
    const relationKeys = Object.keys(reg.pgRelations[codec.name] ?? {});
    if (codec.attributes) {
      Object.entries(codec.attributes).forEach(([attributeName, col]) => {
        const { via, identicalVia } = col;
        if (via != null) {
          if (typeof via === "string") {
            if (!relationKeys.includes(via)) {
              throw new Error(
                `${codec.name} claims attribute '${attributeName}' is via relation '${via}', but there is no such relation.`,
              );
            }
          } else {
            if (!relationKeys.includes(via.relation)) {
              throw new Error(
                `${codec.name} claims attribute '${attributeName}' is via relation '${via.relation}', but there is no such relation.`,
              );
            }
          }
        }
        if (identicalVia) {
          if (typeof identicalVia === "string") {
            if (!relationKeys.includes(identicalVia)) {
              throw new Error(
                `${codec.name} claims attribute '${attributeName}' is identicalVia relation '${identicalVia}', but there is no such relation.`,
              );
            }
          } else {
            if (!relationKeys.includes(identicalVia.relation)) {
              throw new Error(
                `${codec.name} claims attribute '${attributeName}' is identicalVia relation '${identicalVia.relation}', but there is no such relation.`,
              );
            }
          }
        }
      });
    }
  }
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export function makeRegistryBuilder(): PgRegistryBuilder<{}, {}, {}, {}> {
  const registryConfig: PgRegistryConfig<any, any, any> = {
    pgExecutors: Object.create(null),
    pgCodecs: Object.create(null),
    pgResources: Object.create(null),
    pgRelations: Object.create(null),
  };

  const builder: PgRegistryBuilder<any, any, any, any> = {
    getRegistryConfig() {
      return registryConfig;
    },

    addExecutor(executor) {
      const existing = registryConfig.pgExecutors[executor.name];
      if (existing) {
        if (existing !== executor) {
          throw new Error(
            `Attempted to add a second executor named '${
              executor.name
            }' (existing: ${inspect(existing)}, new: ${inspect(executor)})`,
          );
        }
        return builder;
      }
      registryConfig.pgExecutors[executor.name] = executor;
      return builder;
    },

    addCodec(codec) {
      const existing = registryConfig.pgCodecs[codec.name];
      if (existing) {
        if (existing !== codec) {
          throw new Error(
            `Attempted to add a second codec named '${
              codec.name
            }' (existing: ${inspect(existing)}, new: ${inspect(codec)})`,
          );
        }
        return builder;
      }
      registryConfig.pgCodecs[codec.name] = codec;
      if (codec.arrayOfCodec) {
        this.addCodec(codec.arrayOfCodec);
      }
      if (codec.domainOfCodec) {
        this.addCodec(codec.domainOfCodec);
      }
      if (codec.rangeOfCodec) {
        this.addCodec(codec.rangeOfCodec);
      }
      if (codec.baseCodec) {
        this.addCodec(codec.baseCodec);
      }
      if (codec.attributes) {
        for (const col of Object.values(codec.attributes)) {
          this.addCodec(col.codec);
        }
      }
      return builder;
    },

    addResource(resource) {
      this.addExecutor(resource.executor);
      const existing = registryConfig.pgResources[resource.name] as
        | PgResourceOptions
        | undefined;
      if (existing) {
        if (existing !== resource) {
          throw new Error(
            `Attempted to add a second resource named '${
              resource.name
            }':\n  First represented ${printResourceFrom(
              existing,
            )}.\n  Second represents ${printResourceFrom(
              resource,
            )}.\n  Details: ${chalk.bold.blue.underline`https://err.red/p2rc`}`,
          );
        }
        return builder;
      }
      this.addCodec(resource.codec);
      registryConfig.pgResources[resource.name] = resource;
      return builder;
    },

    addRelation(localCodec, relationName, remoteResourceOptions, relation) {
      if (!registryConfig.pgCodecs[localCodec.name]) {
        throw new Error(
          `Adding a relation before adding the codec is forbidden.`,
        );
      }
      if (!registryConfig.pgResources[remoteResourceOptions.name]) {
        throw new Error(
          `Adding a relation before adding the resource is forbidden.`,
        );
      }
      if (!registryConfig.pgRelations[localCodec.name]) {
        registryConfig.pgRelations[localCodec.name] = Object.create(null);
      }
      registryConfig.pgRelations[localCodec.name][relationName] = {
        localCodec,
        remoteResourceOptions,
        ...relation,
      } as PgCodecRelationConfig<
        PgCodecWithAttributes,
        PgResourceOptions<any, PgCodecWithAttributes, any, any>
      >;
      return builder;
    },

    build() {
      return EXPORTABLE(
        (makeRegistry, registryConfig) => makeRegistry(registryConfig),
        [makeRegistry, registryConfig],
        "registry",
      );
    },
  };
  return builder;
}

exportAs("@dataplan/pg", makeRegistryBuilder, "makeRegistryBuilder");

export function pgResourceOptions<
  const TResourceOptions extends PgResourceOptions<any, any, any, any>,
>(options: TResourceOptions) {
  return options;
}

exportAs("@dataplan/pg", pgResourceOptions, "pgResourceOptions");

function printResourceFrom(resource: PgResourceOptions): string {
  if (typeof resource.from === "function") {
    return `a function accepting ${
      resource.parameters?.length
    } parameters and returning SQL type '${
      sql.compile(resource.codec.sqlType).text
    }'`;
  } else {
    return `a table/view/etc called '${sql.compile(resource.from).text}'`;
  }
}
