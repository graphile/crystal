import type {
  ASTVisitor,
  DirectiveNode,
  FieldNode,
  FragmentDefinitionNode,
  FragmentSpreadNode,
  SelectionNode,
  SelectionSetNode,
  ValidationContext,
  ValidationRule,
} from "graphql";
import * as graphql from "graphql";

import { graphqlHasStreamDefer } from "./incremental.ts";

const { getNullableType, GraphQLError, isListType, Kind } = graphql;

/*
 * When the installed version of `graphql` doesn't support `@defer` and
 * `@stream`, Grafast provides the directives itself (see `incremental.ts`).
 * GraphQL.js won't validate usage of these directives in that case, so the
 * rules below polyfill the incremental delivery validation rules from
 * GraphQL.js v17.
 */

function getDirective(
  node: { readonly directives?: ReadonlyArray<DirectiveNode> },
  name: string,
): DirectiveNode | undefined {
  return node.directives?.find((d) => d.name.value === name);
}

function getArgument(directive: DirectiveNode, name: string) {
  return directive.arguments?.find((a) => a.name.value === name);
}

/**
 * Labels on `@defer` and `@stream` must be static strings, and must be unique
 * across the document.
 */
function DeferStreamDirectiveLabelRule(context: ValidationContext): ASTVisitor {
  const knownLabels = new Map<string, DirectiveNode>();
  return {
    Directive(node) {
      const name = node.name.value;
      if (name !== "defer" && name !== "stream") return;
      const labelValue = getArgument(node, "label")?.value;
      if (labelValue === undefined || labelValue.kind === Kind.NULL) return;
      if (labelValue.kind !== Kind.STRING) {
        context.reportError(
          new GraphQLError(
            `Argument "@${name}(label:)" must be a static string.`,
            { nodes: node },
          ),
        );
        return;
      }
      const knownLabel = knownLabels.get(labelValue.value);
      if (knownLabel !== undefined) {
        context.reportError(
          new GraphQLError(
            'Value for arguments "defer(label:)" and "stream(label:)" must be unique across all Defer/Stream directive usages.',
            { nodes: [knownLabel, node] },
          ),
        );
      } else {
        knownLabels.set(labelValue.value, node);
      }
    },
  };
}

/**
 * `@defer` and `@stream` must not be used on the root fields/fragments of a
 * mutation or subscription operation.
 */
function DeferStreamDirectiveOnRootFieldRule(
  context: ValidationContext,
): ASTVisitor {
  return {
    OperationDefinition(operation) {
      if (operation.operation === "query") return;
      const rootType = context.getSchema().getRootType(operation.operation);
      if (!rootType) return;
      const visitedFragments = new Set<string>();
      const check = (selectionSet: SelectionSetNode) => {
        for (const selection of selectionSet.selections) {
          if (selection.kind === Kind.FIELD) {
            const stream = getDirective(selection, "stream");
            if (stream) {
              context.reportError(
                new GraphQLError(
                  `Stream directive cannot be used on root ${operation.operation} type "${rootType.name}".`,
                  { nodes: stream },
                ),
              );
            }
            continue;
          }
          const defer = getDirective(selection, "defer");
          if (defer) {
            context.reportError(
              new GraphQLError(
                `Defer directive cannot be used on root ${operation.operation} type "${rootType.name}".`,
                { nodes: defer },
              ),
            );
          }
          if (selection.kind === Kind.INLINE_FRAGMENT) {
            check(selection.selectionSet);
          } else {
            const fragmentName = selection.name.value;
            if (visitedFragments.has(fragmentName)) continue;
            visitedFragments.add(fragmentName);
            const fragment = context.getFragment(fragmentName);
            if (fragment) check(fragment.selectionSet);
          }
        }
      };
      check(operation.selectionSet);
      return false;
    },
  };
}

function isSkipped(selection: SelectionNode): boolean {
  const skip = getDirective(selection, "skip");
  if (skip) {
    const ifValue = getArgument(skip, "if")?.value;
    if (
      ifValue === undefined ||
      ifValue.kind === Kind.VARIABLE ||
      (ifValue.kind === Kind.BOOLEAN && ifValue.value)
    ) {
      return true;
    }
  }
  const include = getDirective(selection, "include");
  if (include) {
    const ifValue = getArgument(include, "if")?.value;
    if (
      ifValue !== undefined &&
      (ifValue.kind === Kind.VARIABLE ||
        (ifValue.kind === Kind.BOOLEAN && !ifValue.value))
    ) {
      return true;
    }
  }
  return false;
}

/**
 * `@defer` and `@stream` are not supported on subscription operations unless
 * they're disabled via `if: false` (or a variable).
 */
function DeferStreamDirectiveOnValidOperationsRule(
  context: ValidationContext,
): ASTVisitor {
  return {
    OperationDefinition(operation) {
      if (operation.operation !== "subscription") return;
      const visitedFragments = new Set<string>();
      const check = (
        selectionSet: SelectionSetNode,
        spreadPath: ReadonlyArray<FragmentSpreadNode>,
      ) => {
        for (const selection of selectionSet.selections) {
          if (isSkipped(selection)) continue;
          for (const directive of selection.directives ?? []) {
            const name = directive.name.value;
            if (name !== "defer" && name !== "stream") continue;
            const ifValue = getArgument(directive, "if")?.value;
            if (
              ifValue !== undefined &&
              (ifValue.kind === Kind.VARIABLE ||
                (ifValue.kind === Kind.BOOLEAN && !ifValue.value))
            ) {
              continue;
            }
            context.reportError(
              new GraphQLError(
                `${name === "defer" ? "Defer" : "Stream"} directive not supported on subscription operations. Disable \`@${name}\` by setting the \`if\` argument to \`false\`.`,
                { nodes: [directive, ...spreadPath] },
              ),
            );
          }
          if (selection.kind === Kind.FRAGMENT_SPREAD) {
            const fragmentName = selection.name.value;
            if (visitedFragments.has(fragmentName)) continue;
            visitedFragments.add(fragmentName);
            const fragment = context.getFragment(fragmentName);
            if (fragment) {
              check(fragment.selectionSet, [selection, ...spreadPath]);
            }
          } else if (selection.selectionSet) {
            check(selection.selectionSet, spreadPath);
          }
        }
      };
      check(operation.selectionSet, []);
      return false;
    },
  };
}

/**
 * `@stream` may only be used on list fields.
 */
function StreamDirectiveOnListFieldRule(
  context: ValidationContext,
): ASTVisitor {
  return {
    Directive(node) {
      if (node.name.value !== "stream") return;
      const fieldDef = context.getFieldDef();
      const parentType = context.getParentType();
      if (!fieldDef || !parentType) return;
      if (!isListType(getNullableType(fieldDef.type))) {
        context.reportError(
          new GraphQLError(
            `Directive "@stream" cannot be used on non-list field "${parentType.name}.${fieldDef.name}".`,
            { nodes: node },
          ),
        );
      }
    },
  };
}

/**
 * A field with `@stream` must not overlap with any other field of the same
 * response name (this is part of `OverlappingFieldsCanBeMergedRule` in
 * GraphQL.js v17). Grafast relies on this when planning `@stream`.
 *
 * NOTE: this is deliberately the strict, modern rule: any overlap involving
 * `@stream` is a conflict, even if the `@stream` arguments are identical (see
 * https://github.com/graphql/defer-stream-wg/discussions/100). The pre-2023
 * drafts (`SameStreamDirective`) only required overlapping fields to have
 * identical `@stream` directives. The strict rule rejects everything the old
 * rule did, so it's safe for Grafast's current (pre-2023) incremental delivery
 * implementation, and documents accepted today will remain valid once Grafast
 * moves to the modern incremental delivery format.
 */
function StreamDirectiveOverlappingFieldsRule(
  context: ValidationContext,
): ASTVisitor {
  // Without `@stream` in the schema, any use of it is already an error
  if (!context.getSchema().getDirective("stream")) return {};
  const selectionSets: SelectionSetNode[] = [];
  let hasStream = false;
  const reported = new Map<FieldNode, Set<FieldNode>>();
  const selectionSetIds = new Map<SelectionSetNode, number>();
  const checkedGroups = new Set<string>();

  function collectFields(
    selectionSet: SelectionSetNode,
    fieldsByResponseName: Map<string, Set<FieldNode>>,
    visitedFragments: Set<string>,
  ) {
    for (const selection of selectionSet.selections) {
      if (selection.kind === Kind.FIELD) {
        const responseName = (selection.alias ?? selection.name).value;
        let fields = fieldsByResponseName.get(responseName);
        if (!fields) {
          fields = new Set();
          fieldsByResponseName.set(responseName, fields);
        }
        fields.add(selection);
      } else if (selection.kind === Kind.INLINE_FRAGMENT) {
        collectFields(
          selection.selectionSet,
          fieldsByResponseName,
          visitedFragments,
        );
      } else {
        const fragmentName = selection.name.value;
        if (visitedFragments.has(fragmentName)) continue;
        visitedFragments.add(fragmentName);
        const fragment: FragmentDefinitionNode | null | undefined =
          context.getFragment(fragmentName);
        if (fragment) {
          collectFields(
            fragment.selectionSet,
            fieldsByResponseName,
            visitedFragments,
          );
        }
      }
    }
  }

  function report(responseName: string, a: FieldNode, b: FieldNode) {
    if (reported.get(b)?.has(a)) return;
    let set = reported.get(a);
    if (set?.has(b)) return;
    if (!set) {
      set = new Set();
      reported.set(a, set);
    }
    set.add(b);
    context.reportError(
      new GraphQLError(
        `Fields "${responseName}" conflict because they have overlapping stream directives. Use different aliases on the fields to fetch both if this was intentional.`,
        { nodes: [a, b] },
      ),
    );
  }

  function check(selectionSetList: ReadonlyArray<SelectionSetNode>) {
    // Check each group of selection sets only once; this prevents infinite
    // recursion through fragment cycles and exponential work on fragment
    // fan-out.
    const key = selectionSetList
      .map((s) => {
        let id = selectionSetIds.get(s);
        if (id === undefined) {
          id = selectionSetIds.size;
          selectionSetIds.set(s, id);
        }
        return id;
      })
      .sort((a, z) => a - z)
      .join(",");
    if (checkedGroups.has(key)) return;
    checkedGroups.add(key);

    const fieldsByResponseName = new Map<string, Set<FieldNode>>();
    const visitedFragments = new Set<string>();
    for (const selectionSet of selectionSetList) {
      collectFields(selectionSet, fieldsByResponseName, visitedFragments);
    }
    for (const [responseName, fieldSet] of fieldsByResponseName) {
      if (fieldSet.size < 2) continue;
      const fields = [...fieldSet];
      for (let i = 0; i < fields.length; i++) {
        if (!getDirective(fields[i], "stream")) continue;
        for (let j = 0; j < fields.length; j++) {
          if (j < i) report(responseName, fields[j], fields[i]);
          else if (j > i) report(responseName, fields[i], fields[j]);
        }
      }
      // Overlapping fields have their selection sets merged, so check those
      // together too.
      const subSelectionSets = fields
        .map((f) => f.selectionSet)
        .filter((s): s is SelectionSetNode => s != null);
      if (subSelectionSets.length > 1) {
        check(subSelectionSets);
      }
    }
  }

  return {
    SelectionSet(node) {
      selectionSets.push(node);
    },
    Directive(node) {
      if (node.name.value === "stream") hasStream = true;
    },
    Document: {
      leave() {
        if (!hasStream) return;
        for (const selectionSet of selectionSets) {
          check([selectionSet]);
        }
      },
    },
  };
}

/**
 * The validation rules relating to `@defer` and `@stream` that the installed
 * version of GraphQL.js does not already provide. Add these to your
 * validation rules (in addition to `specifiedRules`) when using incremental
 * delivery.
 */
export const incrementalValidationRules: ReadonlyArray<ValidationRule> =
  Object.freeze(
    graphqlHasStreamDefer
      ? []
      : [
          DeferStreamDirectiveOnRootFieldRule,
          DeferStreamDirectiveOnValidOperationsRule,
          DeferStreamDirectiveLabelRule,
          StreamDirectiveOnListFieldRule,
          StreamDirectiveOverlappingFieldsRule,
        ],
  );
