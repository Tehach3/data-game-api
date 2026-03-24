import { HttpStatus } from '@nestjs/common';
import { AppException } from './app.exception';

export class DatabaseConnectionException extends AppException {
  constructor(detail: string) {
    super(
      'No se pudo establecer conexión con la base de datos',
      detail,
      'El servicio no está disponible en este momento. Por favor, intenta de nuevo más tarde.',
      'error.db.connection',
      HttpStatus.SERVICE_UNAVAILABLE,
    );
  }
}

export class RequestTimeoutAppException extends AppException {
  constructor() {
    super(
      'La solicitud superó el tiempo máximo de espera',
      'El servidor no pudo procesar la solicitud dentro del tiempo límite configurado.',
      'La operación tardó demasiado. Por favor, intenta nuevamente.',
      'error.request.timeout',
      HttpStatus.REQUEST_TIMEOUT,
    );
  }
}
