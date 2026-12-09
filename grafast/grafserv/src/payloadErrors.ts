import { GraphQLError } from "grafast/graphql";

export function operationError(reason: unknown) {
  if (reason instanceof GraphQLError) return reason;
  const error =
    reason instanceof Error
      ? reason
      : new Error("Request failed without an error", { cause: reason });
  return new GraphQLError(error.message, { originalError: error });
}

/** Preserve shared and frozen payloads when formatting or masking errors. */
export function mapPayloadErrors(
  payload: any,
  transform: (error: any) => unknown,
) {
  const incremental = mapEntries(payload.incremental, transform);
  const completed = mapEntries(payload.completed, transform);
  if (
    payload.errors === undefined &&
    incremental === payload.incremental &&
    completed === payload.completed
  )
    return payload;
  const masked = { __proto__: Object.getPrototypeOf(payload), ...payload };
  if (payload.errors !== undefined)
    masked.errors = payload.errors.map(transform);
  if (incremental !== payload.incremental) masked.incremental = incremental;
  if (completed !== payload.completed) masked.completed = completed;
  return masked;
}

function mapEntries(
  entries: readonly any[] | undefined,
  transform: (error: any) => unknown,
) {
  if (entries === undefined) return entries;
  let masked: any[] | undefined;
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    if (entry.errors !== undefined) {
      masked ??= entries.slice();
      masked[i] = {
        __proto__: Object.getPrototypeOf(entry),
        ...entry,
        errors: entry.errors.map(transform),
      };
    }
  }
  return masked ?? entries;
}
