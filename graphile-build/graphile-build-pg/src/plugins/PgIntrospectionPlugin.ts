import { setTimeout } from "node:timers/promises";
import type { KeysOfType, PgExecutor, PgExecutorContext } from "@dataplan/pg";
import type { PromiseOrDirect, Step } from "grafast";
import type { GatherPluginContext } from "graphile-build";
import { EXPORTABLE, gatherConfig } from "graphile-build";
import type {
  Introspection,
  IntrospectionDataForEntities,
  IntrospectOptions,
  PgAttribute,
  PgAuthMembers,
  PgClass,
  PgConstraint,
  PgDepend,
  PgDescription,
  PgEnum,
  PgExtension,
  PgIndex,
  PgInherits,
  PgLanguage,
  PgNamespace,
  PgProc,
  PgRange,
  PgRoles,
  PgType,
  RunQuery,
} from "pg-introspection";
import { augmentIntrospectionData, introspectRaw } from "pg-introspection";

import { version } from "../version.ts";
import { watchFixtures } from "../watchFixtures.ts";
import {
  type MutableMultipassOptions,
  postgraphileMultipass,
  postgraphilePrune,
} from "./PgIntrospectionPolicies.ts";

declare global {
  namespace GraphileBuild {
    interface PgIntrospectionEntitySelection {
      // If you add more pg-introspection entities e.g. via the
      // pgIntrospection_options hook, expand this selection so the types know
      // about it.
      database: true;
      namespaces: true;
      classes: true;
      attributes: true;
      constraints: true;
      procs: true;
      roles: true;
      auth_members: true;
      types: true;
      enums: true;
      extensions: true;
      indexes: true;
      languages: true;
      ranges: true;
      depends: true;
      descriptions: true;
      inherits: true;
      policies: true;
      am: true;
    }
    type PgIntrospectionEntities =
      keyof GraphileBuild.PgIntrospectionEntitySelection & string;
  }
}

const DEFAULT_ENTITIES: readonly GraphileBuild.PgIntrospectionEntities[] =
  Object.freeze([
    "database",
    "namespaces",
    "classes",
    "attributes",
    "constraints",
    "procs",
    "roles",
    "auth_members",
    "types",
    "enums",
    "extensions",
    "indexes",
    "languages",
    "ranges",
    "depends",
    "descriptions",
    "inherits",
    "policies",
    "am",
  ]);

const sleep = (ms: number, signal: AbortSignal, $$stop: symbol) =>
  setTimeout(ms, undefined, { signal }).then(null, () => $$stop);

/** Someone else created */
const CLASH_CODES = ["23505", "42P06", "42P07", "42710"];

/** Connection failed */
const CONNECTION_CODES = [
  "ECONNREFUSED",
  "ECONNRESET",
  "ENOTFOUND",
  "EAI_AGAIN",
  "ETIMEDOUT",
  "EHOSTUNREACH",
  "ENOENT", // Unix sockets
  "57P01", // admin_shutdown
  "57P03", // cannot_connect_now
];

/** The database could not be reached; trying again later may succeed */
const isConnectionError = (e: any): boolean => {
  const code: unknown = e?.code;
  return (
    typeof code === "string" &&
    (CONNECTION_CODES.includes(code) || code.startsWith("08")) // connection_exception
  );
};

export type PgEntityWithId =
  | PgNamespace
  | PgClass
  | PgConstraint
  | PgProc
  | PgRoles
  | PgType
  | PgEnum
  | PgExtension
  | PgExtension
  | PgIndex
  | PgLanguage;

declare global {
  namespace GraphileBuild {
    interface GatherOptions {
      /**
       * Default: `false`
       *
       * Multipass introspection helps to minimize the amount of data fetched
       * from the database for introspection, and in doing so reduces memory
       * usage and schema build times. It starts by looking just at the
       * resources in your chosen schemas (and only those you have access to)
       * and then spiders out from there based on runtime
       * discovery of dependencies.
       *
       * However, this optimization might omit things from your pgRegistry that
       * you want for your plans but are not using in your generated schema (or
       * maybe you're using a plugin it's not compatible with).
       *
       * We recommend setting this option to `true` to enable multipass introspection.
       * By default, PostGraphile introspects the entire database in a single SQL query,
       * which can increase memory usage and produce a larger `pgRegistry`.
       *
       * Multipass introspection produces a filtered view of the database. For
       * example, a table's introspected constraints do not necessarily include
       * every constraint in PostgreSQL.
       */
      pgMultipassIntrospection?: boolean;

      /**
       * Should we attempt to install the watch fixtures into the database?
       *
       * Default: true
       */
      installWatchFixtures?: boolean;

      /** The `maxClientQueues` option to be passed to PgExecutor */
      pgExecutorMaxClientQueues?: number;
    }
  }

  namespace GraphileConfig {
    interface Plugins {
      PgIntrospectionPlugin: true;
    }

    interface GatherHelpers {
      pgIntrospection: {
        getIntrospection(): PromiseOrDirect<IntrospectionResults>;
        getService(serviceName: string): Promise<{
          introspection: Introspection;
          pgService: GraphileConfig.PgServiceConfiguration;
        }>;
        getExecutorForService(serviceName: string): PgExecutor;

        getNamespace(
          serviceName: string,
          id: string,
        ): Promise<PgNamespace | undefined>;
        getClasses(serviceName: string): Promise<PgClass[]>;
        getClass(serviceName: string, id: string): Promise<PgClass | undefined>;
        getConstraint(
          serviceName: string,
          id: string,
        ): Promise<PgConstraint | undefined>;
        getProc(serviceName: string, id: string): Promise<PgProc | undefined>;
        getRoles(serviceName: string, id: string): Promise<PgRoles | undefined>;
        getType(serviceName: string, id: string): Promise<PgType | undefined>;
        getEnum(serviceName: string, id: string): Promise<PgEnum | undefined>;
        getExtension(
          serviceName: string,
          id: string,
        ): Promise<PgExtension | undefined>;
        getIndex(serviceName: string, id: string): Promise<PgIndex | undefined>;
        getLanguage(
          serviceName: string,
          id: string,
        ): Promise<PgLanguage | undefined>;

        getAttribute(
          serviceName: string,
          classId: string,
          attributeNumber: number,
        ): Promise<PgAttribute | undefined>;
        // getAuthMembers(
        //   serviceName: string,
        //   id: string,
        // ): Promise<PgAuthMembers | undefined>;
        // getRange(serviceName: string, id: string): Promise<PgRange | undefined>;
        // getDepend(
        //   serviceName: string,
        //   id: string,
        // ): Promise<PgDepend | undefined>;
        // getDescription(
        //   serviceName: string,
        //   id: string,
        // ): Promise<PgDescription | undefined>;

        getAttributesForClass(
          serviceName: string,
          classId: string,
        ): Promise<PgAttribute[]>;
        getConstraintsForClass(
          serviceName: string,
          classId: string,
        ): Promise<PgConstraint[]>;
        getForeignConstraintsForClass(
          serviceName: string,
          classId: string,
        ): Promise<PgConstraint[]>;
        getInheritedForClass(
          serviceName: string,
          classId: string,
        ): Promise<PgInherits[]>;
        getInheritanceChildrenForClass(
          serviceName: string,
          classId: string,
        ): Promise<PgInherits[]>;
        getNamespaceByName(
          serviceName: string,
          namespaceName: string,
        ): Promise<PgNamespace | undefined>;
        getClassByName(
          serviceName: string,
          namespaceName: string,
          tableName: string,
        ): Promise<PgClass | undefined>;
        getTypeByName(
          serviceName: string,
          namespaceName: string,
          typeName: string,
        ): Promise<PgType | undefined>;
        getTypeByArray(
          serviceName: string,
          arrayId: string,
        ): Promise<PgType | undefined>;
        getEnumsForType(serviceName: string, typeId: string): Promise<PgEnum[]>;
        getRangeByType(
          serviceName: string,
          typeId: string,
        ): Promise<PgRange | undefined>;
        getExtensionByName(
          serviceName: string,
          extensionName: string,
        ): Promise<PgExtension | undefined>;
        /**
         * Discard cached introspection results so the next gather introspects
         * again; call this before triggering a regather when configuration
         * that affects multipass discovery changes.
         */
        invalidateIntrospection(): void;
      };
    }

    interface GatherHooks {
      pgIntrospection_options(event: {
        serviceName: string;
        options: PgIntrospectOptions;
      }): PromiseOrDirect<void>;
      pgIntrospection_introspection(event: {
        introspection: Introspection;
        serviceName: string;
      }): PromiseOrDirect<void>;
      pgIntrospection_namespace(event: {
        entity: PgNamespace;
        serviceName: string;
      }): PromiseOrDirect<void>;
      pgIntrospection_class(event: {
        entity: PgClass;
        serviceName: string;
      }): PromiseOrDirect<void>;
      pgIntrospection_attribute(event: {
        entity: PgAttribute;
        serviceName: string;
      }): PromiseOrDirect<void>;
      pgIntrospection_constraint(event: {
        entity: PgConstraint;
        serviceName: string;
      }): PromiseOrDirect<void>;
      pgIntrospection_proc(event: {
        entity: PgProc;
        serviceName: string;
      }): PromiseOrDirect<void>;
      pgIntrospection_role(event: {
        entity: PgRoles;
        serviceName: string;
      }): PromiseOrDirect<void>;
      pgIntrospection_auth_member(event: {
        entity: PgAuthMembers;
        serviceName: string;
      }): PromiseOrDirect<void>;
      pgIntrospection_type(event: {
        entity: PgType;
        serviceName: string;
      }): PromiseOrDirect<void>;
      pgIntrospection_enum(event: {
        entity: PgEnum;
        serviceName: string;
      }): PromiseOrDirect<void>;
      pgIntrospection_extension(event: {
        entity: PgExtension;
        serviceName: string;
      }): PromiseOrDirect<void>;
      pgIntrospection_index(event: {
        entity: PgIndex;
        serviceName: string;
      }): PromiseOrDirect<void>;
      pgIntrospection_language(event: {
        entity: PgLanguage;
        serviceName: string;
      }): PromiseOrDirect<void>;
      pgIntrospection_range(event: {
        entity: PgRange;
        serviceName: string;
      }): PromiseOrDirect<void>;
      pgIntrospection_depend(event: {
        entity: PgDepend;
        serviceName: string;
      }): PromiseOrDirect<void>;
      pgIntrospection_description(event: {
        entity: PgDescription;
        serviceName: string;
      }): PromiseOrDirect<void>;
    }
  }
}

interface PgIntrospectOptions
  extends IntrospectOptions<GraphileBuild.PgIntrospectionEntities> {
  multipass?: false | MutableMultipassOptions;
}

type RawIntrospectionResults = Array<{
  pgService: GraphileConfig.PgServiceConfiguration;
  options: PgIntrospectOptions;
  introspectionData: IntrospectionDataForEntities<GraphileBuild.PgIntrospectionEntities>;
}>;
type IntrospectionResults = Array<{
  pgService: GraphileConfig.PgServiceConfiguration;
  introspection: Introspection<GraphileBuild.PgIntrospectionEntities>;
}>;

interface Cache {
  introspectionResultsPromise: null | Promise<RawIntrospectionResults>;
  dirty: boolean;
}

interface State {
  getIntrospectionPromise: null | PromiseOrDirect<IntrospectionResults>;
  executors: {
    [key: string]: PgExecutor;
  };
}

async function getIntrospection(
  info: GatherPluginContext<State, Cache>,
  serviceName: string,
) {
  const introspections = await info.helpers.pgIntrospection.getIntrospection();
  const relevant = introspections.find(
    (intro) => intro.pgService.name === serviceName,
  );
  if (!relevant) {
    throw new Error(`Could not find database '${serviceName}'`);
  }
  return relevant.introspection;
}

function makeGetEntities<
  TKey extends KeysOfType<Introspection, Array<PgEntityWithId>> &
    keyof Introspection,
>(loc: TKey) {
  return async (
    info: GatherPluginContext<State, Cache>,
    serviceName: string,
  ): Promise<Introspection[TKey]> => {
    const introspection = await getIntrospection(info, serviceName);
    const list = introspection[loc];
    if (!list) {
      throw new Error(
        `Could not find database '${serviceName}''s introspection results for '${loc}'`,
      );
    }
    return list as any[];
  };
}

export const PgIntrospectionPlugin: GraphileConfig.Plugin = {
  name: "PgIntrospectionPlugin",
  description:
    "Introspects PostgreSQL databases and makes the results available to other plugins",
  version: version,

  // Run before PgRegistryPlugin because we want all the introspection to be
  // triggered/announced before the registryBuilder is built.
  before: ["PgRegistryPlugin"],

  gather: gatherConfig({
    namespace: "pgIntrospection",
    initialCache: (): Cache => ({
      introspectionResultsPromise: null,
      dirty: false,
    }),
    initialState: (): State => ({
      getIntrospectionPromise: null,
      executors: Object.create(null),
    }),
    helpers: {
      getExecutorForService(info, serviceName) {
        const { constant, context, object } = info.lib.grafast;
        const { PgExecutor } = info.lib.dataplanPg;
        if (info.state.executors[serviceName]) {
          return info.state.executors[serviceName];
        }
        const pgService = info.resolvedPreset.pgServices?.find(
          (db) => db.name === serviceName,
        );
        if (!pgService) {
          throw new Error(`Database '${serviceName}' not found`);
        }
        const { pgSettingsKey, withPgClientKey } = pgService;
        /* TODO: consider replacing the `withPgClient` with:
           ```
           withPgClient: assertNotNull(
             ctx.get(withPgClientKey),
             `Server is misconfigured; unable to find '${withPgClientKey}' in context.`,
           ),
           ```
        */
        const contextCallback =
          pgSettingsKey != null
            ? EXPORTABLE(
                (context, object, pgSettingsKey, withPgClientKey) => () => {
                  const ctx = context();
                  return object({
                    pgSettings: ctx.get(pgSettingsKey),
                    withPgClient: ctx.get(withPgClientKey),
                  }) as Step<PgExecutorContext<any>>;
                },
                [context, object, pgSettingsKey, withPgClientKey],
                "contextCallback",
              )
            : EXPORTABLE(
                (constant, context, object, withPgClientKey) => () => {
                  const ctx = context();
                  return object({
                    pgSettings: constant(null),
                    withPgClient: ctx.get(withPgClientKey),
                  }) as Step<PgExecutorContext<any>>;
                },
                [constant, context, object, withPgClientKey],
                "contextCallback",
              );
        const maxClientQueues = info.options.pgExecutorMaxClientQueues;
        const pgExecutorConfig =
          maxClientQueues !== undefined
            ? EXPORTABLE(
                (contextCallback, maxClientQueues, serviceName) => ({
                  name: serviceName,
                  context: contextCallback,
                  maxClientQueues,
                }),
                [contextCallback, maxClientQueues, serviceName],
              )
            : EXPORTABLE(
                (contextCallback, serviceName) => ({
                  name: serviceName,
                  context: contextCallback,
                }),
                [contextCallback, serviceName],
              );
        const executor = EXPORTABLE(
          (PgExecutor, pgExecutorConfig) => new PgExecutor(pgExecutorConfig),
          [PgExecutor, pgExecutorConfig],
          serviceName === "main" ? `executor` : `${serviceName}Executor`,
        );

        info.state.executors[serviceName] = executor;
        return executor;
      },

      async getNamespace(info, serviceName, id) {
        const introspection = await getIntrospection(info, serviceName);
        return introspection.getNamespace({ id });
      },
      getClasses: makeGetEntities("classes"),
      async getClass(info, serviceName, id) {
        const introspection = await getIntrospection(info, serviceName);
        return introspection.getClass({ id });
      },
      async getConstraint(info, serviceName, id) {
        const introspection = await getIntrospection(info, serviceName);
        return introspection.getConstraint({ id });
      },
      async getProc(info, serviceName, id) {
        const introspection = await getIntrospection(info, serviceName);
        return introspection.getProc({ id });
      },
      async getRoles(info, serviceName, id) {
        const introspection = await getIntrospection(info, serviceName);
        return introspection.getRoles({ id });
      },
      async getType(info, serviceName, id) {
        const introspection = await getIntrospection(info, serviceName);
        return introspection.getType({ id });
      },
      async getEnum(info, serviceName, id) {
        const introspection = await getIntrospection(info, serviceName);
        return introspection.getEnum({ id });
      },
      async getExtension(info, serviceName, id) {
        const introspection = await getIntrospection(info, serviceName);
        return introspection.getExtension({ id });
      },
      async getIndex(info, serviceName, id) {
        const introspection = await getIntrospection(info, serviceName);
        return introspection.getIndex({ id });
      },
      async getLanguage(info, serviceName, id) {
        const introspection = await getIntrospection(info, serviceName);
        return introspection.getLanguage({ id });
      },

      async getAttribute(info, serviceName, classId, attributeNumber) {
        const pgClass = await info.helpers.pgIntrospection.getClass(
          serviceName,
          classId,
        );
        return pgClass?.getAttribute({ number: attributeNumber });
      },

      async getAttributesForClass(info, serviceName, classId) {
        const pgClass = await info.helpers.pgIntrospection.getClass(
          serviceName,
          classId,
        );
        return pgClass?.getAttributes() ?? [];
      },

      async getConstraintsForClass(info, serviceName, classId) {
        const pgClass = await info.helpers.pgIntrospection.getClass(
          serviceName,
          classId,
        );
        return pgClass?.getConstraints() ?? [];
      },

      async getForeignConstraintsForClass(info, serviceName, classId) {
        const pgClass = await info.helpers.pgIntrospection.getClass(
          serviceName,
          classId,
        );
        return pgClass?.getForeignConstraints() ?? [];
      },

      async getInheritedForClass(info, serviceName, classId) {
        // const pgClass = await info.helpers.pgIntrospection.getClass(serviceName, classId);
        const introspection = await getIntrospection(info, serviceName);
        const list = introspection.inherits;
        // PERF: cache
        return list.filter((entity) => entity.inhrelid === classId);
      },

      async getInheritanceChildrenForClass(info, serviceName, classId) {
        const introspection = await getIntrospection(info, serviceName);
        const list = introspection.inherits;
        // PERF: cache
        return list.filter((entity) => entity.inhparent === classId);
      },

      async getNamespaceByName(info, serviceName, name) {
        const introspection = await getIntrospection(info, serviceName);
        return introspection.getNamespace({ name });
      },

      async getClassByName(info, serviceName, schemaName, tableName) {
        const introspection = await getIntrospection(info, serviceName);
        const namespace = introspection.getNamespace({ name: schemaName });
        return namespace?.getClass({ name: tableName });
      },

      async getTypeByName(info, serviceName, schemaName, typeName) {
        const introspection = await getIntrospection(info, serviceName);
        return introspection.getType({ schemaName, name: typeName });
      },

      async getTypeByArray(info, serviceName, arrayId) {
        const introspection = await getIntrospection(info, serviceName);
        return introspection.getType({ arrayId });
      },

      async getEnumsForType(info, serviceName, typeId) {
        const type = await info.helpers.pgIntrospection.getType(
          serviceName,
          typeId,
        );
        return type?.getEnumValues() ?? [];
      },

      async getRangeByType(info, serviceName, typeId) {
        const type = await info.helpers.pgIntrospection.getType(
          serviceName,
          typeId,
        );
        return type?.getRange();
      },

      async getExtensionByName(info, serviceName, extensionName) {
        const introspection = await getIntrospection(info, serviceName);
        return introspection.getExtension({ name: extensionName });
      },

      invalidateIntrospection(info) {
        info.cache.introspectionResultsPromise = null;
        info.cache.dirty = true;
      },

      getIntrospection(info) {
        // IMPORTANT: introspection shouldn't change within a single run (even
        // if the cache does), thus we add it to state.
        return (
          info.state.getIntrospectionPromise ??
          (info.state.getIntrospectionPromise = (async () => {
            // If the cache is dirty, clear it now we're about to replace it.
            if (info.cache.dirty) {
              info.cache.introspectionResultsPromise = null;
              info.cache.dirty = false;
            }
            // Introspect the database (or read it from CLEAN cache)
            const introspectionPromise =
              info.cache.introspectionResultsPromise ??
              (info.cache.introspectionResultsPromise =
                introspectPgServices(info));

            // Don't cache errors
            introspectionPromise.then(null, () => {
              info.cache.introspectionResultsPromise = null;
            });

            const rawIntrospections = await introspectionPromise;

            const introspections: IntrospectionResults = rawIntrospections.map(
              ({ pgService, introspectionData, options }) => {
                const clonedData = structuredClone(introspectionData);
                // IMPORTANT: augmentation must NOT be cached, because other plugins mutate it.
                const introspection = augmentIntrospectionData(
                  options,
                  clonedData,
                );
                return {
                  pgService,
                  introspection,
                };
              },
            );

            // Store the resolved state, so access during announcements doesn't cause the system to hang
            info.state.getIntrospectionPromise = introspections;

            // Announce the introspection results.
            // NOTE: we must not *cache* this, because it needs to run on every
            // gather. We only do it once per gather though, so writing to state
            // is fine.
            await Promise.all(
              introspections.map(async (result) => {
                const { introspection, pgService } = result;

                const {
                  namespaces,
                  classes,
                  attributes,
                  constraints,
                  procs,
                  roles,
                  auth_members,
                  types,
                  enums,
                  extensions,
                  indexes,
                  languages,
                  ranges,
                  depends,
                  descriptions,
                } = introspection;

                function announce<
                  TEvent extends keyof GraphileConfig.GatherHooks,
                >(
                  eventName: TEvent,
                  entities: GraphileConfig.GatherHooks[TEvent] extends (
                    firstArg: { entity: infer V; serviceName: string },
                    ...rest: any[]
                  ) => any
                    ? V[]
                    : never,
                ) {
                  const promises: Promise<any>[] = [];
                  for (const entity of entities) {
                    promises.push(
                      (info.process as any)(eventName, {
                        entity: entity,
                        serviceName: pgService.name,
                      }),
                    );
                  }
                  return Promise.all(promises);
                }
                await info.process("pgIntrospection_introspection", {
                  introspection,
                  serviceName: pgService.name,
                });
                await announce("pgIntrospection_namespace", namespaces);
                await announce("pgIntrospection_class", classes);
                await announce("pgIntrospection_attribute", attributes);
                await announce("pgIntrospection_constraint", constraints);
                await announce("pgIntrospection_proc", procs);
                await announce("pgIntrospection_role", roles);
                await announce("pgIntrospection_auth_member", auth_members);
                await announce("pgIntrospection_type", types);
                await announce("pgIntrospection_enum", enums);
                await announce("pgIntrospection_extension", extensions);
                await announce("pgIntrospection_index", indexes);
                await announce("pgIntrospection_language", languages);
                await announce("pgIntrospection_range", ranges);
                await announce("pgIntrospection_depend", depends);
                await announce("pgIntrospection_description", descriptions);
              }),
            );

            return introspections;
          })())
        );
      },
      async getService(info, serviceName) {
        const all = await info.helpers.pgIntrospection.getIntrospection();
        const match = all.find((n) => n.pgService.name === serviceName);
        if (!match) {
          throw new Error(
            `Could not find results for database '${serviceName}'`,
          );
        }
        return match;
      },
    },

    hooks: {
      async pgRegistry_PgRegistryBuilder_init(info, _event) {
        await info.helpers.pgIntrospection.getIntrospection();
      },
      pgRegistry_PgRegistryBuilder_pgExecutors(info, event) {
        for (const pgService of info.resolvedPreset.pgServices ?? []) {
          const executor = info.helpers.pgIntrospection.getExecutorForService(
            pgService.name,
          );
          event.registryBuilder.addExecutor(executor);
        }
      },
    },

    async watch(info, callback) {
      const { withSuperuserPgClientFromPgService } = info.lib.dataplanPg;
      const { abortable, noop } = info.lib.grafast;
      const unlistens: Array<() => void> = [];
      for (const pgService of info.resolvedPreset.pgServices ?? []) {
        if (!pgService.pgSubscriber) {
          console.warn(
            `pgService '${pgService.name}' does not have a pgSubscriber, and thus cannot be used for watch mode`,
          );
          continue;
        }
        const $$stop = Symbol("stop");
        const controller = new AbortController();
        const signal = controller.signal;
        unlistens.push(() => void controller.abort());

        const regather = () => {
          // Delete the introspection results
          info.cache.introspectionResultsPromise = null;
          // Deleting the introspection results is not sufficient since they might be replaced before gather runs again
          info.cache.dirty = true;
          // Trigger re-gather
          callback();
        };

        // install the watch fixtures
        if (info.options.installWatchFixtures ?? true) {
          // Without the fixtures no change is ever notified, so a database
          // that cannot be reached yet must not disable watch mode for good.
          const installWatchFixtures = async (attempts: number) => {
            try {
              await withSuperuserPgClientFromPgService(
                pgService,
                null,
                (client) => client.query({ text: watchFixtures }),
              );
              if (attempts > 0) {
                // Changes made before the fixtures existed were not notified
                regather();
              }
            } catch (e) {
              const code = e?.code;
              if (CLASH_CODES.includes(code)) {
                // Ignore; most likely someone else is installing it currently
              } else if (isConnectionError(e)) {
                let delay = 50 * Math.pow(1.5, attempts);
                const MAX_DELAY = 30_000;
                if (delay > MAX_DELAY) {
                  delay = MAX_DELAY * (Math.random() + 0.5);
                }
                console.warn(
                  `Failed to connect to '${pgService.name}' to install watch fixtures (${e}); waiting ${delay.toFixed(0)}ms then retrying`,
                );
                const result = await abortable(
                  signal,
                  $$stop,
                  sleep(delay, signal, $$stop),
                );
                if (result !== $$stop) {
                  installWatchFixtures(attempts + 1).then(null, noop);
                }
              } else {
                console.warn(
                  `Failed to install watch fixtures into '${pgService.name}'.\nInstalling watch fixtures requires superuser privileges; have you correctly configured a 'superuserConnectionString'?\nYou may also opt to configure 'installWatchFixtures: false' and install them yourself.\n\nPostgres says: ${e}`,
                );
              }
            }
          };
          await installWatchFixtures(0);
        }
        try {
          let eventStream =
            await pgService.pgSubscriber.subscribe("postgraphile_watch");
          const waitNext = () => {
            const next = Promise.resolve(
              abortable(signal, $$stop, eventStream.next()),
            );
            next.then(
              (event) => {
                if (event === $$stop) {
                  // Terminate the stream
                  if (eventStream.return) {
                    const result = eventStream.return();
                    result.then(null, noop);
                  } else if (eventStream.throw) {
                    const result = eventStream.throw(
                      new Error("Please stop streaming events now."),
                    );
                    result.then(null, noop);
                  }
                } else {
                  if (event.done) {
                    // This should never happen
                    return restart();
                  } else {
                    try {
                      regather();
                    } finally {
                      // Wait for the next event
                      waitNext();
                    }
                  }
                }
              },
              (e) => {
                return restart(e);
              },
            );
          };
          let attempts = 0;
          const restart = async (e?: Error) => {
            attempts++;
            let delay = 50 * Math.pow(1.5, attempts - 1);
            const MAX_DELAY = 30_000;
            if (delay > MAX_DELAY) delay = MAX_DELAY * (Math.random() + 0.5);
            console.error(
              `postgraphile_watch subscription failed (${e}); waiting ${delay.toFixed(0)}ms then re-establishing`,
            );
            const result = await abortable(
              signal,
              $$stop,
              sleep(delay, signal, $$stop),
            );
            if (result === $$stop) {
              return;
            }
            try {
              eventStream =
                await pgService.pgSubscriber!.subscribe("postgraphile_watch");
            } catch (e) {
              return restart(e);
            }
            regather();
            // Reset to success
            attempts = 0;
            waitNext();
          };
          waitNext();
        } catch (e) {
          console.warn(`Failed to watch '${pgService.name}': ${e}`);
        }
      }
      return () => {
        for (const cb of unlistens) {
          try {
            cb();
          } catch {
            /*nom nom nom*/
          }
        }
      };
    },
  }),
};

function introspectPgServices(
  info: GatherPluginContext<State, Cache>,
): Promise<RawIntrospectionResults> {
  const { withPgClientFromPgService } = info.lib.dataplanPg;
  const pgServices = info.resolvedPreset.pgServices;
  if (!pgServices) {
    return Promise.resolve([]);
  }

  const seenNames = new Map<string, number>();
  const seenPgSettingsKeys = new Map<string, number>();
  const seenWithPgClientKeys = new Map<string, number>();

  // Resolve the promise ASAP so dependents can `getIntrospection()` and then
  // `getClass` or whatever from the result.
  return Promise.all(
    pgServices.map(async (pgService, i) => {
      // Validate there's no conflicts between pgServices
      const { name, pgSettingsKey, withPgClientKey } = pgService;
      if (!name) {
        throw new Error(`pgServices[${i}] has no name`);
      }
      if (!withPgClientKey) {
        throw new Error(`pgServices[${i}] has no withPgClientKey`);
      }
      {
        const existingIndex = seenNames.get(name);
        if (existingIndex != null) {
          throw new Error(
            `pgServices[${i}] has the same name as pgServices[${existingIndex}] (${JSON.stringify(
              name,
            )})`,
          );
        }
        seenNames.set(name, i);
      }
      {
        const existingIndex = seenWithPgClientKeys.get(withPgClientKey);
        if (existingIndex != null) {
          throw new Error(
            `pgServices[${i}] has the same withPgClientKey as pgServices[${existingIndex}] (${JSON.stringify(
              withPgClientKey,
            )})`,
          );
        }
        seenWithPgClientKeys.set(withPgClientKey, i);
      }
      if (pgSettingsKey) {
        const existingIndex = seenPgSettingsKeys.get(pgSettingsKey);
        if (existingIndex != null) {
          throw new Error(
            `pgServices[${i}] has the same pgSettingsKey as pgServices[${existingIndex}] (${JSON.stringify(
              pgSettingsKey,
            )})`,
          );
        }
        seenPgSettingsKeys.set(pgSettingsKey, i);
      }

      // Do the introspection
      const { introspectionData, options } = await withPgClientFromPgService(
        pgService,
        pgService.pgSettingsForIntrospection ?? null,
        async (client) => {
          const runQuery: RunQuery = async (text, values) => {
            const {
              rows: [row],
            } = await client.query<[string]>({
              text,
              values,
              arrayMode: true,
            });
            return row?.[0];
          };
          const options: PgIntrospectOptions = {
            runQuery,
            filters: { depends: "deptype in ('a', 'e')" },
            prune: postgraphilePrune,
            onlyEntities: [...DEFAULT_ENTITIES],
            multipass: info.resolvedPreset.gather?.pgMultipassIntrospection
              ? postgraphileMultipass({ schemas: pgService.schemas })
              : false,
          };
          await info.process("pgIntrospection_options", {
            serviceName: name,
            options,
          });
          const introspectionData = await introspectRaw(options);
          return { introspectionData, options };
        },
      );
      return { pgService, introspectionData, options };
    }),
  );
}
