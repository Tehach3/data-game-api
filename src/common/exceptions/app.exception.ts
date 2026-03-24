import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * Excepción base del sistema.
 *
 * @param mensaje      Mensaje técnico (para logs/desarrolladores).
 * @param detalle      Explicación detallada del error.
 * @param clientMessage Mensaje de fallback si la clave no existe en messages.properties.
 * @param messageKey   Clave en messages.properties que resuelve el mensaje al cliente.
 */
export class AppException extends HttpException {
  constructor(
    readonly mensaje: string,
    readonly detalle: string,
    readonly clientMessage: string,
    readonly messageKey: string,
    status: HttpStatus,
  ) {
    super({ mensaje, detalle, clientMessage, messageKey }, status);
  }
}
