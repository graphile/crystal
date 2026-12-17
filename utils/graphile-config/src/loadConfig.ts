/* eslint-disable @typescript-eslint/no-require-imports */
import "./interfaces.ts";

import { access } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

import type { Extension } from "interpret";
import { jsVariants as baseJsVariants } from "interpret";

const jsVariants = { ...baseJsVariants };
const tsVariant = jsVariants[".ts"];
const tsxVariant = jsVariants[".tsx"];
if (tsVariant && !jsVariants[".mts"]) {
  jsVariants[".mts"] = tsVariant;
}
if (tsVariant && !jsVariants[".cts"]) {
  jsVariants[".cts"] = tsVariant;
}
if (tsxVariant && !jsVariants[".mtsx"]) {
  jsVariants[".mtsx"] = tsxVariant;
}
if (tsxVariant && !jsVariants[".ctsx"]) {
  jsVariants[".ctsx"] = tsxVariant;
}

const extensions = Object.keys(jsVariants);

async function exists(filePath: string): Promise<boolean> {
  try {
    await access(filePath);
    return true;
  } catch (e) {
    if (e.code === "ENOENT") {
      return false;
    } else {
      throw e;
    }
  }
}

function loaderError(reason: unknown) {
  const hasReason = Boolean(reason);
  return hasReason
    ? reason
    : new Error("Config loader failed without an error", { cause: reason });
}

async function registerLoader(loader: Extension | null): Promise<void> {
  if (loader === null) {
    // noop
  } else if (Array.isArray(loader)) {
    let firstError;
    for (const entry of loader) {
      try {
        await registerLoader(entry);
        return;
      } catch (e) {
        firstError ??= loaderError(e);
      }
    }
    throw firstError ?? new Error(`Empty array handler`);
  } else if (typeof loader === "string") {
    require(loader);
  } else if (typeof loader === "object" && loader != null) {
    const loaderModule = require(loader.module);
    loader.register(loaderModule);
  } else {
    throw new Error("Unsupported loader");
  }
}

function fixESMShenanigans(requiredModule: any): any {
  if (
    typeof requiredModule.default === "object" &&
    requiredModule.default !== null &&
    !Array.isArray(requiredModule.default)
  ) {
    return requiredModule.default;
  }
  return requiredModule;
}

function isESMError(e: unknown) {
  return (
    typeof e === "object" &&
    e != null &&
    "code" in e &&
    (e.code === "ERR_REQUIRE_ESM" || e.code === "ERR_REQUIRE_ASYNC_MODULE")
  );
}

async function importDefaultExport(resolvedPath: string) {
  try {
    return (await import(pathToFileURL(resolvedPath).href)).default;
  } catch (reason) {
    throw loaderError(reason);
  }
}

async function loadDefaultExport(resolvedPath: string, extension: string) {
  // Attempt to import using native TypeScript support if appropriate
  let originalError: unknown;
  if (process.features.typescript && /\.[cm]?tsx?$/.test(extension)) {
    try {
      // Node has `require(esm)` support, but also for a `.cjsx` file it should
      // still use `require()`
      return fixESMShenanigans(require(resolvedPath));
    } catch (e) {
      originalError = loaderError(e);
      if (isESMError(e)) {
        // This is the most likely result, since TypeScript uses ESM syntax.
        try {
          return await importDefaultExport(resolvedPath);
        } catch {
          // Nevermind; try a loader
        }
      }
      // Nevermind; try a loader
    }
  }

  // No luck? Let's try loading the loaders
  try {
    await registerLoader(jsVariants[extension]);
  } catch (e) {
    console.error(`No loader could be loaded for ${extension} files: ${e}`);
    throw originalError ?? loaderError(e);
  }

  // And now lets attempt to import
  try {
    return fixESMShenanigans(require(resolvedPath));
  } catch (e) {
    if (isESMError(e)) {
      // It's an ESModule, so `require()` won't work. Let's use `import()`!
      return await importDefaultExport(resolvedPath);
    } else {
      throw loaderError(e);
    }
  }
}

export async function loadConfig(
  configPath?: string | null,
): Promise<GraphileConfig.Preset | null> {
  if (configPath != null) {
    // Explicitly load the file the user has indicated

    const resolvedPath = resolve(process.cwd(), configPath);

    /**
     * When attempting to load multiple matching extensions, if all fail we
     * want to throw the first non-ESM error raised - it might well be an
     * application error.
     */
    let firstError: unknown;
    // First try one of the supported loaders.
    for (const extension of extensions) {
      if (resolvedPath.endsWith(extension)) {
        try {
          return await loadDefaultExport(resolvedPath, extension);
        } catch (e) {
          if (!isESMError(e)) {
            firstError ??= loaderError(e);
          }
          // Multiple extensions might match - e.g. both `.swc.tsx` and `.tsx`;
          // continue to the next one.
        }
      }
    }
    if (firstError != null) {
      throw firstError;
    }

    // Fallback to direct import
    return await importDefaultExport(resolvedPath);
  } else {
    // There's no config path; look for a `graphile.config.*`

    const basePath = resolve(process.cwd(), "graphile.config");
    for (const extension of extensions) {
      const resolvedPath = basePath + extension;
      if (await exists(resolvedPath)) {
        // This file exists; whatever happens, we will try this file only.
        try {
          return await loadDefaultExport(resolvedPath, extension);
        } catch (e) {
          if (isESMError(e)) {
            // Fallback to direct import
            return await importDefaultExport(resolvedPath);
          } else {
            throw e;
          }
        }
      }
    }
  }

  // No config found
  return null;
}
