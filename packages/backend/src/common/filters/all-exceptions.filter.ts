import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common'
import type { Response } from 'express'
import { Logger } from 'nestjs-pino'
import { AppError } from '../errors'

@Catch()
@Injectable()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(private readonly logger: Logger) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp()
    const res = ctx.getResponse<Response>()

    if (exception instanceof AppError) {
      if (exception.statusCode >= 500) {
        this.logger.error({ err: exception }, exception.message)
      } else {
        this.logger.warn({ code: exception.code }, exception.message)
      }

      if (exception.statusCode === 429) {
        const retryAfter = exception.details?.['retryAfter']
        if (typeof retryAfter === 'number') {
          res.setHeader('Retry-After', String(retryAfter))
        }
      }

      res.status(exception.statusCode).json({
        error: {
          code: exception.code,
          message: exception.message,
          ...(exception.details ? { details: exception.details } : {}),
        },
      })
      return
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus()
      const body = exception.getResponse()
      const message =
        typeof body === 'object' && body !== null && 'message' in body
          ? (Array.isArray((body as Record<string, unknown>)['message'])
              ? ((body as Record<string, unknown>)['message'] as string[]).join(', ')
              : String((body as Record<string, unknown>)['message']))
          : exception.message

      res.status(status).json({
        error: {
          code: httpStatusToCode(status),
          message,
        },
      })
      return
    }

    this.logger.error({ err: exception }, 'Unhandled exception')
    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred',
      },
    })
  }
}

function httpStatusToCode(status: number): string {
  const map: Record<number, string> = {
    400: 'BAD_REQUEST',
    401: 'UNAUTHORIZED',
    403: 'FORBIDDEN',
    404: 'NOT_FOUND',
    422: 'UNPROCESSABLE_ENTITY',
    429: 'TOO_MANY_REQUESTS',
    500: 'INTERNAL_SERVER_ERROR',
    502: 'BAD_GATEWAY',
    503: 'SERVICE_UNAVAILABLE',
  }
  return map[status] ?? `HTTP_${status}`
}
