export const STREAM_BATCH_TARGET = Number(
  typeof process === "undefined"
    ? 1000
    : (process.env.GRAFAST_STREAM_BATCH_TARGET ?? 1000),
);
if (!Number.isSafeInteger(STREAM_BATCH_TARGET) || STREAM_BATCH_TARGET < 1) {
  throw new Error("GRAFAST_STREAM_BATCH_TARGET must be a positive integer");
}
export const EMPTY_ROWS: readonly never[] = Object.freeze([]);
