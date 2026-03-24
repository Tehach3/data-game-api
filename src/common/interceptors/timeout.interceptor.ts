import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Observable, TimeoutError, throwError } from 'rxjs';
import { catchError, timeout } from 'rxjs/operators';
import { RequestTimeoutAppException } from '../exceptions';

@Injectable()
export class TimeoutInterceptor implements NestInterceptor {
  constructor(private readonly cfg: ConfigService) {}

  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const ms = this.cfg.get<number>('app.requestTimeoutMs') ?? 30000;

    return next.handle().pipe(
      timeout(ms),
      catchError((err) => {
        if (err instanceof TimeoutError) {
          return throwError(() => new RequestTimeoutAppException());
        }
        return throwError(() => err);
      }),
    );
  }
}
