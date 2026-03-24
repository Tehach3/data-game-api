import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { MongooseError } from 'mongoose';
import { AppException } from '../exceptions/app.exception';
import { MessagesService } from '../messages/messages.service';

@Injectable()
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  constructor(private readonly messages: MessagesService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    const errorId = crypto.randomUUID();
    const timestamp = new Date().toISOString();
    const endpoint = `${request.method} ${request.url}`;

    this.logger.error(
      `[${errorId}] ${endpoint}`,
      exception instanceof Error ? exception.stack : String(exception),
    );

    // ── Excepciones propias del sistema ──────────────────────────────────
    if (exception instanceof AppException) {
      const status = exception.getStatus();
      const clientMessage = this.messages.get(exception.messageKey, exception.clientMessage);

      return void response.status(status).json({
        errorId,
        statusCode: status,
        mensaje: exception.mensaje,
        detalle: exception.detalle,
        clientMessage,
        timestamp,
        endpoint,
      });
    }

    // ── Errores de Mongoose / MongoDB ─────────────────────────────────────
    if (
      exception instanceof MongooseError ||
      (exception instanceof Error && isMongoNetworkError(exception))
    ) {
      const status = HttpStatus.SERVICE_UNAVAILABLE;
      const clientMessage = this.messages.get(
        'error.db.connection',
        'El servicio no está disponible en este momento. Por favor, intenta de nuevo más tarde.',
      );

      return void response.status(status).json({
        errorId,
        statusCode: status,
        mensaje: 'Error de conexión con la base de datos',
        detalle: (exception as Error).message,
        clientMessage,
        timestamp,
        endpoint,
      });
    }

    // ── HttpException genérica de NestJS ──────────────────────────────────
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = exception.getResponse() as string | { message: string | string[] };
      const mensaje =
        typeof body === 'string'
          ? body
          : Array.isArray(body.message)
            ? body.message.join('; ')
            : body.message;
      const clientMessage = this.messages.get('error.generic', 'Ha ocurrido un error en la solicitud.');

      return void response.status(status).json({
        errorId,
        statusCode: status,
        mensaje,
        detalle: mensaje,
        clientMessage,
        timestamp,
        endpoint,
      });
    }

    // ── Error desconocido ─────────────────────────────────────────────────
    const status = HttpStatus.INTERNAL_SERVER_ERROR;
    const clientMessage = this.messages.get(
      'error.internal',
      'Ha ocurrido un error inesperado. Por favor, contacta al soporte indicando el errorId.',
    );

    return void response.status(status).json({
      errorId,
      statusCode: status,
      mensaje: 'Error interno del servidor',
      detalle: exception instanceof Error ? exception.message : 'Error desconocido',
      clientMessage,
      timestamp,
      endpoint,
    });
  }
}

function isMongoNetworkError(err: Error): boolean {
  const name = err.constructor?.name ?? '';
  return (
    name.includes('Mongo') ||
    err.message.includes('ECONNREFUSED') ||
    err.message.includes('ETIMEDOUT') ||
    err.message.includes('topology was destroyed')
  );
}
