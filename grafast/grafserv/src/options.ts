import { createHash } from "node:crypto";

import { isAsyncIterable, isDev, isSafeError } from "grafast";
import type { AsyncExecutionResult, ExecutionResult } from "grafast/graphql";
import * as graphql from "grafast/graphql";

import type { MaskErrorFn } from "./interfaces.ts";
import { mapPayloadErrors, operationError } from "./payloadErrors.ts";

const { GraphQLError } = graphql;
// Only the non-ambiguous characters
const RANDOM_STRING_LETTERS = "ABCDEFGHJKLMNPQRTUVWXYZ2346789";
const RANDOM_STRING_LETTERS_LENGTH = RANDOM_STRING_LETTERS.length;

const sha1 = (text: string) =>
  createHash("sha1").update(text).digest("base64url");

const randomString = (length = 10) => {
  let str = "";
  for (let i = 0; i < length; i++) {
    str +=
      RANDOM_STRING_LETTERS[
        Math.floor(Math.random() * RANDOM_STRING_LETTERS_LENGTH)
      ];
  }
  return str;
};

export function defaultMaskError(
  error: graphql.GraphQLError,
): graphql.GraphQLError {
  if (!error.originalError && error instanceof GraphQLError) {
    // Things like 'Cannot return null for non-nullable field'
    return error;
  } else if (
    error.originalError instanceof GraphQLError &&
    error.originalError.originalError == null
  ) {
    return error;
  } else if (error.originalError != null && isSafeError(error.originalError)) {
    return new GraphQLError(error.originalError.message, {
      nodes: error.nodes,
      source: error.source,
      positions: error.positions,
      path: error.path,
      originalError: error.originalError,
      extensions: error.originalError.extensions ?? null,
    });
  } else {
    // Hash so similar errors can easily be grouped
    const hash = sha1(String(error));
    const errorId = randomString();
    console.error(
      "Masked GraphQL error (hash: '%s', id: '%s')\n%s\n%O",
      hash,
      errorId,
      error,
      error.originalError ?? error,
    );
    return new GraphQLError(
      `An error occurred (logged with hash: '${hash}', id: '${errorId}')`,
      {
        nodes: error.nodes,
        source: error.source,
        positions: error.positions,
        path: error.path,
        originalError: error.originalError,
        // Deliberately wipe the extensions
        extensions: {
          errorId,
        },
      },
    );
  }
}

function devMakeMaskError(callback: MaskErrorFn): MaskErrorFn {
  let warnedAboutMaskErrorCallback = false;
  return (error) => {
    const path = error.path;
    const replacement = callback(error);
    if (!warnedAboutMaskErrorCallback && replacement.path !== path) {
      warnedAboutMaskErrorCallback = true;
      console.warn(
        `[WARNING] Your maskError callback is changing the error path; please reuse the path of the original error to ensure compliance with the GraphQL specification. We will not issue this warning again until the server is restarted or another maskError function is provided.`,
      );
    }
    return replacement;
  };
}

export const makeMaskError: (callback: MaskErrorFn) => MaskErrorFn = isDev
  ? devMakeMaskError
  : (callback: MaskErrorFn) => callback;

export function optionsFromConfig(config: GraphileConfig.ResolvedPreset) {
  const {
    graphqlPath = "/graphql",
    graphqlOverGET = false,
    graphiql = true,
    graphiqlOnGraphQLGET = true,
    graphiqlPath = "/",
    graphiqlStaticPath = "/ruru-static/",
    watch = false,
    eventStreamPath = "/graphql/stream",
    maxRequestLength = 100_000,
    outputDataAsString = false,
    schemaWaitTime = 15000,
    maskError: rawMaskError,
  } = config.grafserv ?? {};
  const { explain } = config.grafast ?? {};
  const maskError = rawMaskError
    ? makeMaskError(rawMaskError)
    : defaultMaskError;
  const maskPayload = (payload: any) => mapPayloadErrors(payload, maskError);
  const maskIterator = (
    result: AsyncGenerator<AsyncExecutionResult>,
  ): AsyncGenerator<AsyncExecutionResult> => {
    async function mask(
      callback: () => Promise<IteratorResult<AsyncExecutionResult>>,
    ) {
      let ir: IteratorResult<AsyncExecutionResult>;
      try {
        ir = await callback();
      } catch (reason) {
        throw maskError(operationError(reason));
      }
      if (ir.done || ir.value == null) return ir;
      const value = maskPayload(ir.value);
      return value === ir.value ? ir : { done: ir.done, value };
    }
    return {
      [Symbol.asyncIterator]() {
        return this;
      },
      async [Symbol.asyncDispose]() {
        await this.return(undefined);
      },
      return(value) {
        return mask(() => result.return(value));
      },
      throw(e) {
        return mask(() => result.throw(e));
      },
      next(...args) {
        return mask(() => result.next(...args));
      },
    };
  };
  const maskExecutionResult = (
    result: ExecutionResult | AsyncGenerator<AsyncExecutionResult>,
  ) => {
    if (isAsyncIterable(result)) {
      return maskIterator(result);
    } else {
      return maskPayload(result);
    }
  };
  return {
    resolvedPreset: config,
    outputDataAsString,
    graphqlPath,
    graphqlOverGET,
    graphiql,
    graphiqlOnGraphQLGET,
    graphiqlPath,
    graphiqlStaticPath,
    watch,
    eventStreamPath,
    maxRequestLength,
    explain,
    schemaWaitTime,
    maskError,
    maskPayload,
    maskIterator,
    maskExecutionResult,
  };
}
export type OptionsFromConfig = ReturnType<typeof optionsFromConfig>;
