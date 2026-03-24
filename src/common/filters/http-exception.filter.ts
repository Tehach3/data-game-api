import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse() as
      | string
      | { message: string | string[] };

    let mensaje: string;

    if (typeof exceptionResponse === 'string') {
      mensaje = exceptionResponse;
    } else {
      const raw = exceptionResponse.message;
      mensaje = Array.isArray(raw) ? raw.join('; ') : raw;
    }

    response.status(status).json({
      statusCode: status,
      error: HttpStatus[status] ?? 'Error',
      mensaje,
    });
  }
}
