import { readFileSync } from "node:fs";
import { join, parse, resolve, sep } from "node:path";

import chalk from "chalk";
import type {
  JSDocTagInfo,
  Node,
  QuickInfo,
  SourceFile,
  Symbol as TSSymbol,
  Type,
  TypeChecker,
} from "typescript";
import {
  createSourceFile,
  isArrayTypeNode,
  isInterfaceDeclaration,
  isPropertySignature,
  isTypeReferenceNode,
  ScriptTarget,
  SymbolFlags,
  TypeFlags,
} from "typescript";

import {
  accessKey,
  configVfs,
  prettyDisplayParts,
  prettyDocumentation,
} from "../../../utils/typescriptVfs.ts";
import type { Mode } from "./cli.ts";

const EXPERIMENTAL_WARNING =
  "Still in development, behavior may not be complete, may be buggy, and may be changed or removed in any release.";

const FORBIDDEN = [
  // PostGraphile V4 workarounds
  "appendPlugins",
  "prependPlugins",
  "skipPlugins",
];

function code(string: string, lang = "") {
  if (string.includes("\n") || string.includes("`")) {
    return `\n\`\`\`${lang}\n${string.trimEnd()}\n\`\`\`\n`;
  } else {
    return `\`${string}\``;
  }
}

const GFM_ALERTS = {
  warning: "WARNING",
  danger: "CAUTION",
} as const;

function callout(
  mode: Mode,
  kind: keyof typeof GFM_ALERTS,
  title: string,
  message: string,
): string {
  if (mode === "docusaurus") {
    const body = message.length > 0 ? message + "\n\n" : "";
    return `:::${kind} ${title}\n\n${body}:::`;
  } else if (mode === "gfm") {
    const heading = `> [!${GFM_ALERTS[kind]}]\n> **${title}**`;
    if (message.length === 0) return heading;

    // Quote blank lines too so multiple paragraphs form one block quote.
    const body = message
      .split(/\r?\n/)
      .map((line) => (line.length > 0 ? `> ${line}` : ">"))
      .join("\n");
    return `${heading}\n>\n${body}`;
  } else {
    const never: never = mode;
    throw new Error(`Unknown Markdown mode '${never}'`);
  }
}

function isInternal(property: TSSymbol, checker: TypeChecker): boolean {
  return property.getJsDocTags(checker).some((tag) => tag.name === "internal");
}

// Filter the displayed signature only. Public properties can depend on
// internal members via indexed access or mapped types.
function optionType(
  info: QuickInfo | undefined,
  property: TSSymbol | undefined,
  checker: TypeChecker,
): string {
  const text = prettyDisplayParts(info?.displayParts, ":");
  if (
    property === undefined ||
    (!text.includes("{") && !text.includes("Pick<"))
  ) {
    return text;
  }

  const prefix = "type Option = ";
  const source = createSourceFile(
    "option.ts",
    prefix + text,
    ScriptTarget.Latest,
  );
  let result = "";
  let start = prefix.length;

  function visit(node: Node, type: Type): void {
    if (isArrayTypeNode(node)) {
      const element = type.getNumberIndexType();
      if (element !== undefined) {
        visit(node.elementType, element.getNonNullableType());
      }
      return;
    }
    if (isPropertySignature(node) && "text" in node.name) {
      const member = type.getProperty(node.name.text);
      if (member !== undefined) {
        if (isInternal(member, checker)) {
          result += source.text.slice(start, node.getFullStart());
          start = node.end;
        } else if (node.type !== undefined) {
          visit(
            node.type,
            checker.getTypeOfSymbol(member).getNonNullableType(),
          );
        }
      }
      return;
    }

    // Pick exposes the selected property names in its second argument.
    if (isTypeReferenceNode(node) && node.typeName.getText(source) === "Pick") {
      const keys = node.typeArguments?.[1];
      const members = type.getProperties();
      const visible = members.filter((member) => !isInternal(member, checker));
      if (keys !== undefined && visible.length < members.length) {
        result += source.text.slice(start, keys.getStart(source));
        result +=
          visible.map((member) => JSON.stringify(member.name)).join(" | ") ||
          "never";
        start = keys.end;
      }
      return;
    }

    node.forEachChild((child) => visit(child, type));
  }

  visit(source, checker.getTypeOfSymbol(property).getNonNullableType());
  return result + source.text.slice(start);
}

export function main(options: {
  filename?: string;
  scope?: string;
  skipModules?: readonly string[];
  mode?: Mode;
}) {
  const { filename, scope, skipModules, mode = "gfm" } = options;
  const skipModule = makeModuleFilter(skipModules);
  const { env, FAKE_FILENAME, getCompletions, getQuickInfo } = configVfs({
    filename,
    initialCode: `const preset: GraphileConfig.Preset`,
  });

  let outputText = ``;
  let last = "";
  let inCode = false;
  function out(text = ""): void {
    if (text === "" && last === "" && !inCode) {
      return;
    }
    let exitCode = false;
    if (!inCode && text.startsWith("```")) {
      inCode = true;
    } else if (text.startsWith("```")) {
      exitCode = true;
    }
    outputText += (inCode ? chalk.green(text) : text) + "\n";
    last = text;
    if (exitCode) {
      inCode = false;
    }
  }
  if (!scope) {
    out(chalk.whiteBright.bold(`# Custom \`GraphileConfig.Preset\` Reference`));
    out();
    out(`\
This reference was autogenerated by \`graphile config options\` using
your local configuration file to determine the plugins and presets (and
hence the configuration options) available. You should regenerate it
from time to time (for example, when you upgrade a module, or add/remove
modules).\
`);
    out();
  }

  // Keep one type checker for the traversal. Quick info queries update the
  // virtual file, so types from successive queries need not share identity.
  const program = env.languageService.getProgram()!;
  const checker = program.getTypeChecker();
  const preset = checker.resolveName(
    "preset",
    program.getSourceFile(FAKE_FILENAME),
    SymbolFlags.Variable,
    false,
  )!;
  const presetType = checker.getTypeOfSymbol(preset);

  const keys: string[] = [];
  if (scope) {
    keys.push(scope);
  } else {
    const completions = getCompletions(" = {");
    if (completions?.entries) {
      for (const entry of completions.entries) {
        if (entry.kind === "property") {
          if (!FORBIDDEN.includes(entry.name)) {
            keys.push(entry.name);
          }
        } else {
          console.error(
            `Did not understand '${entry.kind}' entry on GraphileConfig.Preset`,
          );
        }
      }
    }
    //console.dir(completions);
    keys.sort();
    ["extends", "plugins", "disablePlugins"].reverse().forEach((key) => {
      const i = keys.indexOf(key);
      if (i >= 0) {
        keys.splice(i, 1);
      }
      keys.unshift(key);
    });
  }

  let later: Array<string | undefined> = [];
  function outLater(str?: string): void {
    later.push(str);
  }
  const entries: string[] = [];
  for (const key of keys) {
    const scopeSymbol = presetType.getProperty(key);
    if (scopeSymbol !== undefined && isInternal(scopeSymbol, checker)) {
      continue;
    }
    // Always an object, unless...
    const isArray = [
      "disablePlugins",
      "plugins",
      "extends",
      "pgServices",
    ].includes(key);

    if (isArray) {
      const info = getQuickInfo(` = [];\npreset${accessKey(key)}`);
      entries.push(
        `${chalk.cyanBright(key)}?: ${optionType(info, scopeSymbol, checker)
          .replace(/\| undefined$/, "")
          .trim()}`,
      );
    } else {
      const SUFFIX1 = ` = {`;
      const SUFFIX2 = `};\n`;
      const withProperty = ` = Object.create(null);\npreset${accessKey(
        key,
      )}${SUFFIX1}${SUFFIX2}`;
      const info = getQuickInfo(withProperty, SUFFIX1.length + SUFFIX2.length);
      entries.push(
        `${chalk.cyanBright(key)}?: ${optionType(info, scopeSymbol, checker)};`,
      );

      const completions = getCompletions(withProperty, SUFFIX2.length);
      const relevant = completions?.entries
        .filter((e) => e.kind === "property")
        .map((r) => r.name)
        .sort();
      if (!scope) {
        outLater(chalk.whiteBright.bold(`## ${chalk.cyanBright.bold(key)}`));
        outLater();
        outLater(prettyDocumentation(info?.documentation));
      }
      outLater();

      if (relevant) {
        const subentries: string[] = [];
        const advancedSubentries: string[] = [];
        const deprecatedSubentries: string[] = [];
        let normal: Array<string | undefined> = [];
        let advanced: Array<string | undefined> = [];
        let deprecated: Array<string | undefined> = [];
        const scopeType =
          scopeSymbol &&
          checker.getTypeOfSymbol(scopeSymbol).getNonNullableType();
        for (const subkey of relevant) {
          const property = scopeType?.getProperty(subkey);
          if (property !== undefined && isInternal(property, checker)) {
            continue;
          }
          const withSubpropertyAccess =
            withProperty + `preset${accessKey(key)}!${accessKey(subkey)}`;
          const info = getQuickInfo(withSubpropertyAccess);

          const tags = getTags(info);
          const displayParts = optionType(info, property, checker);
          const isDeprecated = tags.has("deprecated");
          const isAdvanced = tags.has("advanced");
          const outLaterStill = (line?: string): void => {
            let target = normal;
            if (isDeprecated) {
              target = deprecated;
              if (target.length === 0) {
                target.push("### Deprecated");
                target.push("");
                target.push("These settings should no longer be used.");
              }
            } else if (isAdvanced) {
              target = advanced;
              if (target.length === 0) {
                target.push("### Advanced");
                target.push("");
                target.push(
                  "Only use these settings if you know what you are doing!",
                );
              }
            }
            target.push(line);
          };
          (isDeprecated
            ? deprecatedSubentries
            : isAdvanced
              ? advancedSubentries
              : subentries
          ).push(
            `${chalk.greenBright.bold(subkey)}?: ${displayParts
              .replace(/\| undefined$/, "")
              .trim()};`,
          );
          const level = isAdvanced ? 4 : 3;
          renderOption(subkey, level, info, displayParts, tags, outLaterStill);
          if (property === undefined || !OPTION_NAME.test(subkey)) continue;

          for (const { path, depth, member } of nestedOptions(
            checker,
            property,
            skipModule,
          )) {
            const nestedInfo = getQuickInfo(
              withSubpropertyAccess + "!." + path.join("!."),
            );
            renderOption(
              [subkey, ...path].join("."),
              level + depth,
              nestedInfo,
              optionType(nestedInfo, member, checker),
              getTags(nestedInfo),
              outLaterStill,
            );
          }
        }

        function renderOption(
          path: string,
          level: number,
          info: QuickInfo | undefined,
          displayParts: string,
          tags: Map<string, JSDocTagInfo>,
          outLaterStill: (line?: string) => void,
        ) {
          const advancedTag = tags.get("advanced");
          const deprecatedTag = tags.get("deprecated");
          const experimentalTag = tags.get("experimental");
          const defaultValueTag = tags.get("defaultValue");
          outLaterStill(
            chalk.whiteBright(
              `${"#".repeat(level)} ${chalk.cyanBright.bold(key)}.${chalk.greenBright.bold(path)}`,
            ),
          );
          outLaterStill();
          if (deprecatedTag) {
            outLaterStill(
              callout(
                mode,
                "warning",
                "Deprecated",
                prettyDisplayParts(deprecatedTag.text),
              ),
            );
            outLaterStill();
          }
          if (experimentalTag) {
            outLaterStill(
              callout(
                mode,
                "danger",
                "Experimental",
                prettyDisplayParts(experimentalTag.text) ||
                  EXPERIMENTAL_WARNING,
              ),
            );
            outLaterStill();
          }
          if (advancedTag) {
            outLaterStill(
              callout(
                mode,
                "warning",
                "Advanced",
                prettyDisplayParts(advancedTag.text),
              ),
            );
            outLaterStill();
          }
          const hasDefaultValue = defaultValueTag?.text;
          outLaterStill(
            `${chalk.greenBright.bold("Type")}: ${code(
              displayParts
                ? chalk.whiteBright(displayParts)
                : chalk.gray("unknown"),
              "ts",
            )}${hasDefaultValue ? "  " : ""}`,
          );
          if (hasDefaultValue) {
            outLaterStill(
              `${chalk.greenBright.bold("Default value")}: ${prettyDisplayParts(
                defaultValueTag.text,
              )}`,
            );
          }
          outLaterStill();
          outLaterStill(prettyDocumentation(info?.documentation));
          outLaterStill();
        }

        if (
          subentries.length ||
          advancedSubentries.length ||
          deprecatedSubentries.length
        ) {
          outLater("```ts");
          outLater(`{`);
          const indent = (str: string) => "  " + str.replace(/\n/g, "\n  ");
          for (const entry of subentries) {
            outLater(indent(entry));
          }
          if (subentries.length && advancedSubentries.length) {
            outLater("");
            outLater(indent("// Advanced"));
          }
          for (const entry of advancedSubentries) {
            outLater(indent(entry));
          }
          if (
            (subentries.length || advancedSubentries.length) &&
            deprecatedSubentries.length
          ) {
            outLater("");
            outLater(indent("// Deprecated"));
          }
          for (const entry of deprecatedSubentries) {
            outLater(indent(entry));
          }
          outLater("}");
          outLater("```");
          outLater();
        }
        for (const line of normal) {
          outLater(line);
        }
        for (const line of advanced) {
          outLater(line);
        }
        for (const line of deprecated) {
          outLater(line);
        }
        normal = [];
        advanced = [];
        deprecated = [];
      }
    }
    /*
  if (completions?.entries) {
    for (const entry of completions.entries) {
      if (entry.kind === "property") {
        keys.push(entry.name);
      }
    }
  }
*/
  }

  if (!scope && entries.length) {
    out("```ts");
    out(`{`);
    const indent = (str: string) => "  " + str.replace(/\n/g, "\n  ");
    for (const entry of entries) {
      out(indent(entry));
    }
    out("}");
    out("```");
    out();
  }
  for (const line of later) {
    out(line);
  }
  later = [];
  return outputText.trim() + "\n";
}

// Include children and grandchildren of each direct option.
const MAX_NESTED_DEPTH = 2;

const OPTION_NAME = /^[A-Za-z_][A-Za-z0-9_]*$/;

// Build directories can have a package.json that sets only "type".
function owningPackage(fileName: string): string | undefined {
  const file = resolve(fileName);
  const { root } = parse(file);
  const parts = file.slice(root.length).split(sep);
  while (parts.length > 0) {
    parts.pop();
    const manifest = join(root, ...parts, "package.json");
    try {
      const name = JSON.parse(readFileSync(manifest, "utf8"))?.name;
      if (typeof name === "string" && name.length > 0) return name;
    } catch {
      // Keep looking if the manifest is missing, unreadable or invalid.
    }
  }
}

function makeModuleFilter(names: readonly string[] | undefined) {
  if (names === undefined || names.length === 0) return;

  const excluded = new Set(names);
  for (const name of names) {
    // DefinitelyTyped publishes @scope/pkg as @types/scope__pkg.
    const typesName = name.startsWith("@")
      ? name.slice(1).replace("/", "__")
      : name;
    excluded.add(`@types/${typesName}`);
  }

  const cache = new WeakMap<SourceFile, boolean>();
  return (source: SourceFile): boolean => {
    const cached = cache.get(source);
    if (cached !== undefined) return cached;

    const name = owningPackage(source.fileName);
    const skip = name !== undefined && excluded.has(name);
    cache.set(source, skip);
    return skip;
  };
}

function* nestedOptions(
  checker: TypeChecker,
  parent: TSSymbol,
  skipModule: ((source: SourceFile) => boolean) | undefined,
  ancestors = new Set<Type>(),
): Generator<{ path: string[]; depth: number; member: TSSymbol }> {
  const object = checker.getTypeOfSymbol(parent).getNonNullableType();
  if (ancestors.has(object) || !isConfigObject(checker, object)) {
    return;
  }

  ancestors.add(object);
  for (const property of object.getProperties()) {
    const name = property.name;
    if (
      !OPTION_NAME.test(name) ||
      !property.declarations?.every(
        (declaration) =>
          isPropertySignature(declaration) &&
          skipModule?.(declaration.getSourceFile()) !== true,
      )
    ) {
      continue;
    }
    if (isInternal(property, checker)) continue;
    const documented =
      property.getDocumentationComment(checker).length > 0 ||
      property.getJsDocTags(checker).some(isOptionTag);
    if (documented) {
      yield { path: [name], depth: 1, member: property };
    }
    if (ancestors.size >= MAX_NESTED_DEPTH) {
      continue;
    }
    // Only rendered ancestors contribute to the Markdown heading level.
    for (const child of nestedOptions(
      checker,
      property,
      skipModule,
      ancestors,
    )) {
      yield {
        path: [name, ...child.path],
        depth: child.depth + (documented ? 1 : 0),
        member: child.member,
      };
    }
  }
  ancestors.delete(object);
}

function isConfigObject(checker: TypeChecker, type: Type): boolean {
  // Generic wrappers such as Partial<T> can change the meaning of the
  // original properties and their defaults.
  if (
    (type.aliasTypeArguments?.length ?? 0) > 0 ||
    type
      .getSymbol()
      ?.declarations?.some(
        (declaration) =>
          isInterfaceDeclaration(declaration) &&
          declaration.typeParameters !== undefined,
      )
  ) {
    return false;
  }
  if (type.isIntersection()) {
    return type.types.every((part) => isConfigObject(checker, part));
  }
  return (
    (type.flags & TypeFlags.Object) !== 0 &&
    !type.isClass() &&
    !checker.isArrayType(type) &&
    !checker.isTupleType(type) &&
    type.getCallSignatures().length === 0 &&
    type.getConstructSignatures().length === 0 &&
    !type.getBaseTypes()?.some((base) => base.isClass())
  );
}

function isOptionTag(tag: JSDocTagInfo) {
  return (
    tag.name === "defaultValue" ||
    tag.name === "deprecated" ||
    tag.name === "experimental" ||
    tag.name === "advanced"
  );
}

function getTags(info: QuickInfo | undefined) {
  const tags = new Map<string, JSDocTagInfo>();
  if (!info?.tags) return tags;
  for (const tag of info.tags) {
    const existing = tags.get(tag.name);
    if (existing != null && tag.text != null) {
      if (!existing.text) {
        // Overwrite
        tags.set(tag.name, tag);
      } else {
        // Merge
        tags.set(tag.name, {
          ...existing,
          text: [...existing.text, ...tag.text],
        });
      }
    } else {
      tags.set(tag.name, tag);
    }
  }
  return tags;
}
