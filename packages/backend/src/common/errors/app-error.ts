export abstract class AppError extends Error {
  abstract readonly statusCode: number
  abstract readonly code: string
  readonly details?: Readonly<Record<string, unknown>>

  constructor(
    message: string,
    details?: Readonly<Record<string, unknown>>,
  ) {
    super(message)
    this.name = this.constructor.name
    this.details = details
  }
}

export class NotFoundError extends AppError {
  readonly statusCode = 404
  readonly code = 'NOT_FOUND'
}

export class UnauthorizedError extends AppError {
  readonly statusCode = 401
  readonly code = 'UNAUTHORIZED'
}

export class ForbiddenError extends AppError {
  readonly statusCode = 403
  readonly code = 'FORBIDDEN'
}

export class ValidationError extends AppError {
  readonly statusCode = 400
  readonly code = 'VALIDATION_ERROR'
}

export class PlayerNotFoundError extends AppError {
  readonly statusCode = 404
  readonly code = 'PLAYER_NOT_FOUND'
}

export class RiotApiError extends AppError {
  readonly statusCode = 502
  readonly code = 'RIOT_API_ERROR'
}

export class RiotRateLimitError extends AppError {
  readonly statusCode = 429
  readonly code = 'RIOT_RATE_LIMIT'

  constructor(retryAfter?: number) {
    super(
      'Too many requests to Riot API. Try again later.',
      retryAfter !== undefined ? { retryAfter } : undefined,
    )
  }
}

export class GeminiApiError extends AppError {
  readonly statusCode = 502
  readonly code = 'GEMINI_API_ERROR'
}

export class StateMismatchError extends AppError {
  readonly statusCode = 400
  readonly code = 'STATE_MISMATCH'
}

export class ServiceUnavailableError extends AppError {
  readonly statusCode = 503
  readonly code = 'SERVICE_UNAVAILABLE'
}
