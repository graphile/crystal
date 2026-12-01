import {
  $$safeError,
  FLAG_ERROR,
  FLAG_INHIBITED,
  FLAG_NULL,
} from "./constants.ts";
import { isDev } from "./dev.ts";
import { inspect } from "./inspect.ts";
import type { ExecutionEntryFlags } from "./interfaces.ts";

const $$flagged = Symbol("grafastFlaggedValue");

/**
 * Wrapper for errors to return (rather than throw or reject) from user code.
 */
export interface FlaggedValue<TValue = any> {
  [$$flagged]: true;
  flags: ExecutionEntryFlags;
  value: TValue;
  planId: number | null;
  toString(): string;
}

function flaggedValueToString(this: FlaggedValue) {
  if (this.flags & FLAG_ERROR && this.value instanceof Error) {
    return String(this.value);
  } else if (this.flags & FLAG_INHIBITED && this.value === null) {
    return "INHIBIT";
  } else {
    return `${this.flags}/${inspect(this.value)}`;
  }
}

/** @internal */
export function flaggedValue<T>(
  flags: ExecutionEntryFlags,
  value: any,
  planId: null | number,
): FlaggedValue<T> {
  if (isDev) {
    if (value === null && !(flags & FLAG_NULL)) {
      throw new Error(
        `flaggedValue called with null, but not flagged as null.`,
      );
    }
    if (value === null && !(flags & FLAG_INHIBITED)) {
      throw new Error(
        `flaggedValue called with null, but not flagged as inhibited.`,
      );
    }
  }
  return {
    [$$flagged]: true,
    flags,
    value,
    planId,
    toString: flaggedValueToString,
  };
}

export const $$inhibit = flaggedValue<null>(
  FLAG_NULL | FLAG_INHIBITED,
  null,
  null,
);

/**
 * Used to wrap error values to have Grafast treat them as if they were
 * thrown/rejected (rather than just regular values).
 */
export function flagError<TError extends Error = Error>(
  value: TError,
  planId: number | null = null,
): FlaggedValue<TError> {
  return flaggedValue(FLAG_ERROR, value, planId);
}

/**
 * Is this a flagged value?
 *
 * @internal
 */
export function isFlaggedValue(value: {
  [$$flagged]?: true;
}): value is FlaggedValue {
  return value[$$flagged] === true;
}

export class SafeError<
  TExtensions extends Record<string, any> | undefined =
    | Record<string, any>
    | undefined,
> extends Error {
  static $$export = {
    moduleName: "grafast",
    exportName: "SafeError",
  };
  [$$safeError] = true;
  public extensions: TExtensions;
  constructor(
    message: string,
    extensions: TExtensions = undefined as TExtensions,
    errorOptions?: ErrorOptions,
  ) {
    super(message, errorOptions);
    this.extensions = extensions;
    Object.setPrototypeOf(this, SafeError.prototype);
  }
}

export function isSafeError(error: Error): error is SafeError {
  return (error as any)[$$safeError];
}

/** @internal */
export function planningErrorOrFallback<T>(reason: T): T | Error {
  const hasReason = Boolean(reason);
  return hasReason
    ? reason
    : new Error("Query planning failed without an error", { cause: reason });
}
