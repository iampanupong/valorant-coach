import {
  type CallHandler,
  type ExecutionContext,
  Injectable,
  type NestInterceptor,
} from '@nestjs/common'
import type { Observable } from 'rxjs'
import { tap } from 'rxjs/operators'
import { Logger } from 'nestjs-pino'

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(private readonly logger: Logger) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest<{
      method: string
      url: string
      user?: { gameName?: string }
    }>()
    const start = Date.now()

    return next.handle().pipe(
      tap({
        next: () => {
          this.logger.log(
            { method: req.method, url: req.url, ms: Date.now() - start },
            'request completed',
          )
        },
        error: () => {
          // errors are logged by AllExceptionsFilter
        },
      }),
    )
  }
}
