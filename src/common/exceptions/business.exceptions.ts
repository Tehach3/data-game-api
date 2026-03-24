import { HttpStatus } from '@nestjs/common';
import { AppException } from './app.exception';

export class EventAlreadyOpenException extends AppException {
  constructor(nombreEvento: string) {
    super(
      `Ya existe un evento con estado OPEN: "${nombreEvento}"`,
      'Solo puede haber una sesión activa a la vez. Cierra el evento actual antes de abrir uno nuevo.',
      `No es posible abrir un nuevo evento porque ya hay uno en curso: "${nombreEvento}".`,
      'error.event.already_open',
      HttpStatus.CONFLICT,
    );
  }
}

export class EventAlreadyClosedException extends AppException {
  constructor(nombreEvento: string) {
    super(
      `El evento "${nombreEvento}" ya se encuentra en estado CLOSED`,
      'No se puede cerrar un evento que ya fue cerrado previamente. El estado CLOSED es terminal.',
      `El evento "${nombreEvento}" ya fue cerrado anteriormente y no puede cerrarse nuevamente.`,
      'error.event.already_closed',
      HttpStatus.CONFLICT,
    );
  }
}

export class EmptyBulkPayloadException extends AppException {
  constructor() {
    super(
      'El array de partidas está vacío',
      'El endpoint bulk requiere al menos una partida en el array. Se recibió un array vacío [].',
      'Debes enviar al menos una partida para poder procesar el lote.',
      'error.match.empty_bulk',
      HttpStatus.UNPROCESSABLE_ENTITY,
    );
  }
}

export class NoActiveSessionException extends AppException {
  constructor() {
    super(
      'No existe ninguna sesión de evento activa',
      'Se requiere un evento con estado OPEN para registrar partidas. Abre un evento antes de enviar datos.',
      'No hay ningún evento activo en este momento. Contacta al administrador.',
      'error.session.no_active',
      HttpStatus.FORBIDDEN,
    );
  }
}

export class EventNotFoundException extends AppException {
  constructor(sessionId: string) {
    super(
      `No se encontró ningún evento con id "${sessionId}"`,
      'El ObjectId proporcionado no corresponde a ningún documento en la colección EventSessions.',
      'El evento solicitado no existe. Verifica el identificador e intenta nuevamente.',
      'error.event.not_found',
      HttpStatus.NOT_FOUND,
    );
  }
}
