import "./PgTablesPlugin.ts";
import "graphile-config";

import type {
  PgCodec,
  PgCodecRelation,
  PgCodecWithAttributes,
  PgCondition,
  PgRegistry,
} from "@dataplan/pg";
import { sqlValueWithCodec } from "@dataplan/pg";
import type { Maybe, Setter } from "grafast";
import { EXPORTABLE } from "graphile-build";

import { exportNameHint } from "../utils.ts";
import { version } from "../version.ts";

declare global {
  namespace GraphileConfig {
    interface Plugins {
      PgNodeIdAttributesPlugin: true;
    }
  }

  namespace GraphileBuild {
    interface BehaviorStrings {
      "nodeId:insert": true;
      "nodeId:update": true;
      "nodeId:base": true;
      "nodeId:filterBy": true;
    }
    interface Inflection {
      /**
       * The name of the attribute used as an `ID` input representing a related
       * record ultimately representing the underlying keys.
       */
      nodeIdAttribute(
        this: Inflection,
        details: {
          registry: PgRegistry;
          codec: PgCodecWithAttributes;
          relationName: string;
        },
      ): string;
    }
  }
}

const pgConditionApplyNodeId = EXPORTABLE(
  () =>
    (
      attributeCount: number,
      getIdentifiers: (nodeId: Maybe<string>) => null | readonly any[],
      localAttributeCodecs: PgCodec[],
      localAttributes: readonly string[],
      sql: GraphileBuild.Build["sql"],
      sqlValueWithCodec: GraphileBuild.Build["dataplanPg"]["sqlValueWithCodec"],
      typeName: string,
      condition: PgCondition,
      nodeId: unknown,
    ) => {
      if (nodeId === undefined) {
        return;
      } else if (nodeId === null) {
        for (const localName of localAttributes) {
          condition.where({
            type: "attribute",
            attribute: localName,
            callback: (expression) => sql`${expression} is null`,
          });
        }
        return;
      } else if (typeof nodeId !== "string") {
        throw new Error(
          `Invalid node identifier for '${typeName}'; expected string`,
        );
      } else {
        const identifiers = getIdentifiers(nodeId);
        if (identifiers == null) {
          throw new Error(`Invalid node identifier for '${typeName}'`);
        }
        for (let i = 0; i < attributeCount; i++) {
          const localName = localAttributes[i];
          const value = identifiers[i];
          if (value == null) {
            condition.where({
              type: "attribute",
              attribute: localName,
              callback: (expression) => sql`${expression} is null`,
            });
          } else {
            const codec = localAttributeCodecs[i];
            const sqlRemoteValue = sqlValueWithCodec(value, codec);
            condition.where({
              type: "attribute",
              attribute: localName,
              callback: (expression) => sql`${expression} = ${sqlRemoteValue}`,
            });
          }
        }
      }
    },
  [],
  "pgConditionApplyNodeId",
);

const pgRowTypeApplyNodeId = EXPORTABLE(
  () =>
    (
      attributeCount: number,
      getIdentifiers: (nodeId: Maybe<string>) => null | readonly any[],
      localAttributes: readonly string[],
      typeName: string,
      record: Setter,
      nodeId: unknown,
    ) => {
      if (nodeId === undefined) {
        return;
      } else if (nodeId === null) {
        for (const localName of localAttributes) {
          record.set(localName, null);
        }
        return;
      } else if (typeof nodeId !== "string") {
        throw new Error(
          `Invalid node identifier for '${typeName}'; expected string`,
        );
      } else {
        const identifiers = getIdentifiers(nodeId);
        if (identifiers == null) {
          throw new Error(
            `Invalid node identifier for '${typeName}': ${JSON.stringify(nodeId)}`,
          );
        }
        for (let i = 0; i < attributeCount; i++) {
          const localName = localAttributes[i];
          record.set(localName, identifiers[i]);
        }
      }
    },
  [],
  "pgRowTypeApplyNodeId",
);

export const PgNodeIdAttributesPlugin: GraphileConfig.Plugin = {
  name: "PgNodeIdAttributesPlugin",
  description:
    "Adds nodeId attributes to various inputs representing foreign key relations",
  version: version,
  after: ["PgTablesPlugin", "PgAttributesPlugin"],

  inflection: {
    add: {
      nodeIdAttribute(options, details) {
        return this.singleRelation(details);
      },
    },
  },

  schema: {
    behaviorRegistry: {
      add: {
        "nodeId:insert": {
          description:
            "can we insert to the columns represented by this nodeId which represents a table related via foreign key constraint?",
          entities: ["pgCodecRelation"],
        },
        "nodeId:update": {
          description:
            "can we update the columns represented by this nodeId which represents a table related via foreign key constraint?",
          entities: ["pgCodecRelation"],
        },
        "nodeId:base": {
          description:
            'should we add a nodeId input representing this foreign key constraint to the "base" input type?',
          entities: ["pgCodecRelation"],
        },
        "nodeId:filterBy": {
          description:
            "can we filter by the columns represented by this nodeId which represents a table related via foreign key constraint?",
          entities: ["pgCodecRelation"],
        },
      },
    },

    entityBehavior: {
      // By default, column attributes will be present, so we don't want this to also be set
      pgCodecRelation: [
        "-nodeId:insert",
        "-nodeId:update",
        "-nodeId:base",
        "-nodeId:filterBy",
      ],
    },
    hooks: {
      GraphQLInputObjectType_fields(fields, build, context) {
        const {
          extend,
          inflection,
          graphql: { GraphQLID },
          input: { pgRegistry },
          sql,
        } = build;
        const {
          scope: {
            isPgRowType,
            isPgCompoundType,
            isPgPatch,
            isPgBaseInput,
            pgCodec: rawPgCodec,
            isPgCondition,
          },
          fieldWithHooks,
        } = context;
        if (
          !(isPgRowType || isPgCompoundType || isPgCondition) ||
          !rawPgCodec ||
          !rawPgCodec.attributes ||
          rawPgCodec.isAnonymous
        ) {
          return fields;
        }
        const pgCodec = rawPgCodec as PgCodecWithAttributes;

        const relationEntries = (
          Object.entries(pgRegistry.pgRelations[pgCodec.name] ?? {}) as [
            string,
            PgCodecRelation,
          ][]
        ).filter(
          ([_name, relation]) => !relation.isReferencee && relation.isUnique,
        );

        return relationEntries.reduce(
          (memo, [relationName, relation]) =>
            build.recoverable(memo, () => {
              const typeName = build.getGraphQLTypeNameByPgCodec(
                relation.remoteResource.codec,
                "output",
              );
              if (!typeName) return memo;
              if (typeName === build.inflection.builtin("Query")) {
                return memo;
              }
              const helpers = (
                build as GraphileBuild.Build
              ).nodeIdHelpersForCodec(relation.remoteResource.codec);
              if (!helpers) {
                return memo;
              }
              const { getIdentifiers } = helpers;
              const action = isPgBaseInput
                ? "base"
                : isPgPatch
                  ? "update"
                  : isPgCondition
                    ? "filterBy"
                    : "insert";

              const fieldBehaviorScope = `nodeId:${action}` as const;
              if (
                !build.behavior.pgCodecRelationMatches(
                  relation,
                  fieldBehaviorScope,
                )
              ) {
                return memo;
              }

              const fieldName = inflection.nodeIdAttribute({
                registry: pgRegistry,
                codec: pgCodec,
                relationName,
              });
              const attributes = relation.localAttributes.map(
                (name) => pgCodec.attributes[name],
              );
              const requiresNodeId = attributes.some((attr) => {
                const hasDefault =
                  attr.hasDefault || Boolean(attr.extensions?.tags?.hasDefault);
                return (
                  (attr.notNull || attr.extensions?.tags?.notNull) &&
                  !hasDefault
                );
              });
              const { localAttributes } = relation;
              const attributeCount = localAttributes.length;
              const localAttributeCodecs = localAttributes.map(
                (name) => pgCodec.attributes[name].codec,
              );
              exportNameHint(
                localAttributeCodecs,
                `localAttributeCodecs_${pgCodec.name}_${relationName}`,
              );
              return extend(
                memo,
                {
                  [fieldName]: fieldWithHooks(
                    {
                      fieldName,
                      fieldBehaviorScope,
                      pgCodec,
                    },
                    {
                      type: build.nullableIf(
                        isPgBaseInput ||
                          isPgPatch ||
                          isPgCondition ||
                          !requiresNodeId,
                        GraphQLID,
                      ),
                      // ENHANCE: if the remote columns are the primary keys
                      // then there's no need to actually fetch the record
                      // (unless we want to check it exists).
                      // ENHANCE: we know nodeId will always be unary, so we
                      // could optimize this SQL at execution time when we know
                      // if it is null or not.
                      apply: isPgCondition
                        ? EXPORTABLE(
                            (
                              attributeCount,
                              getIdentifiers,
                              localAttributeCodecs,
                              localAttributes,
                              pgConditionApplyNodeId,
                              sql,
                              sqlValueWithCodec,
                              typeName,
                            ) =>
                              function apply(
                                condition: PgCondition,
                                nodeId: unknown,
                              ) {
                                return pgConditionApplyNodeId(
                                  attributeCount,
                                  getIdentifiers,
                                  localAttributeCodecs,
                                  localAttributes,
                                  sql,
                                  sqlValueWithCodec,
                                  typeName,
                                  condition,
                                  nodeId,
                                );
                              },
                            [
                              attributeCount,
                              getIdentifiers,
                              localAttributeCodecs,
                              localAttributes,
                              pgConditionApplyNodeId,
                              sql,
                              sqlValueWithCodec,
                              typeName,
                            ],
                          )
                        : EXPORTABLE(
                            (
                              attributeCount,
                              getIdentifiers,
                              localAttributes,
                              pgRowTypeApplyNodeId,
                              typeName,
                            ) =>
                              function plan(record: Setter, nodeId: unknown) {
                                return pgRowTypeApplyNodeId(
                                  attributeCount,
                                  getIdentifiers,
                                  localAttributes,
                                  typeName,
                                  record,
                                  nodeId,
                                );
                              },
                            [
                              attributeCount,
                              getIdentifiers,
                              localAttributes,
                              pgRowTypeApplyNodeId,
                              typeName,
                            ],
                          ),
                    },
                  ),
                },
                `Adding input object 'ID' field to ${pgCodec.name} (action = ${action}) representing relation ${relationName}.`,
              );
            }),
          fields,
        );
      },
    },
  },
};
