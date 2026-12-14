import type { NextFunction, Request, Response } from 'express';
import {
  OrderConflictError,
  OrderError,
  OrderNotFoundError,
  OrderValidationError,
  PersistenceError,
} from '../../domain/OrderErrors';

interface ErrorResponseBody {
  error: {
    code: string;
    message: string;
    details?: string[];
  };
}

interface HttpErrorPayload {
  statusCode: number;
  body: ErrorResponseBody;
}

interface ZodLikeError {
  issues: unknown[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every((entry) => typeof entry === 'string')
  );
}

function isErrorResponseBody(value: unknown): value is ErrorResponseBody {
  if (!isRecord(value) || !isRecord(value.error)) {
    return false;
  }

  const details = value.error.details;

  return (
    typeof value.error.code === 'string' &&
    typeof value.error.message === 'string' &&
    (details === undefined || isStringArray(details))
  );
}

function isZodLikeError(error: unknown): error is ZodLikeError {
  return (
    isRecord(error) &&
    error.name === 'ZodError' &&
    Array.isArray(error.issues)
  );
}

function isMalformedJsonError(error: unknown): boolean {
  if (!(error instanceof SyntaxError)) {
    return false;
  }

  const candidate = error as SyntaxError & {
    status?: unknown;
    type?: unknown;
  };

  return (
    candidate.status === 400 ||
    candidate.type === 'entity.parse.failed'
  );
}

function normalizeStatusCode(value: unknown, fallback: number): number {
  if (
    typeof value !== 'number' ||
    !Number.isInteger(value) ||
    value < 400 ||
    value > 599
  ) {
    return fallback;
  }

  return value;
}

function fallbackStatusFor(error: OrderError): number {
  if (error instanceof OrderValidationError) {
    return 400;
  }

  if (error instanceof OrderNotFoundError) {
    return 404;
  }

  if (error instanceof OrderConflictError) {
    return 409;
  }

  if (error instanceof PersistenceError) {
    return 502;
  }

  return 500;
}

function formatZodIssue(issue: unknown): string | undefined {
  if (!isRecord(issue)) {
    return undefined;
  }

  const message =
    typeof issue.message === 'string' ? issue.message : 'Invalid value';
  const path = Array.isArray(issue.path)
    ? issue.path
        .filter(
          (segment): segment is string | number =>
            typeof segment === 'string' || typeof segment === 'number',
        )
        .join('.')
    : '';

  return path.length > 0 ? `${path}: ${message}` : message;
}

function zodErrorPayload(error: ZodLikeError): HttpErrorPayload {
  const details = error.issues
    .map(formatZodIssue)
    .filter((detail): detail is string => detail !== undefined);

  return {
    statusCode: 400,
    body: {
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Request validation failed',
        ...(details.length > 0 ? { details } : {}),
      },
    },
  };
}

function malformedJsonPayload(): HttpErrorPayload {
  return {
    statusCode: 400,
    body: {
      error: {
        code: 'INVALID_JSON',
        message: 'Request body contains invalid JSON',
      },
    },
  };
}

function domainErrorBody(
  error: OrderError,
  statusCode: number,
): ErrorResponseBody {
  let body: ErrorResponseBody | undefined;

  try {
    const candidate: unknown = error.toErrorResponse();

    if (isErrorResponseBody(candidate)) {
      body = {
        error: {
          code: candidate.error.code,
          message: candidate.error.message,
          ...(candidate.error.details &&
          candidate.error.details.length > 0
            ? { details: [...candidate.error.details] }
            : {}),
        },
      };
    }
  } catch {
    body = undefined;
  }

  if (!body) {
    body = {
      error: {
        code: error.code,
        message: error.message,
        ...(error.details.length > 0
          ? { details: [...error.details] }
          : {}),
      },
    };
  }

  if (statusCode >= 500) {
    body.error.message =
      statusCode === 502
        ? 'The order service is temporarily unavailable'
        : 'An unexpected error occurred';
    delete body.error.details;
  }

  return body;
}

function domainErrorPayload(error: OrderError): HttpErrorPayload {
  const fallbackStatus = fallbackStatusFor(error);
  const statusCode =
    error instanceof PersistenceError
      ? 502
      : normalizeStatusCode(error.httpStatus, fallbackStatus);

  return {
    statusCode,
    body: domainErrorBody(error, statusCode),
  };
}

function internalErrorPayload(): HttpErrorPayload {
  return {
    statusCode: 500,
    body: {
      error: {
        code: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred',
      },
    },
  };
}

export function resolveOrderHttpError(error: unknown): HttpErrorPayload {
  if (error instanceof OrderError) {
    return domainErrorPayload(error);
  }

  if (isZodLikeError(error)) {
    return zodErrorPayload(error);
  }

  if (isMalformedJsonError(error)) {
    return malformedJsonPayload();
  }

  return internalErrorPayload();
}

export function orderErrorHandler(
  error: unknown,
  _request: Request,
  response: Response,
  next: NextFunction,
): void {
  if (response.headersSent) {
    next(error);
    return;
  }

  const payload = resolveOrderHttpError(error);
  response.status(payload.statusCode).json(payload.body);
}

export const errorHandler = orderErrorHandler;
export const handleError = orderErrorHandler;

export default orderErrorHandler;