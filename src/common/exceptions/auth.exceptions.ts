import { HttpStatus } from '@nestjs/common';
import { AppException } from './app.exception';

export class EmptyApiKeyException extends AppException {
  constructor() {
    super(
      'El header x-api-key está vacío o no fue enviado',
      'La solicitud no incluye el header de autenticación requerido: x-api-key',
      'Se requiere una API key para acceder a este servicio. Incluye el header x-api-key en tu solicitud.',
      'error.auth.empty_api_key',
      HttpStatus.UNAUTHORIZED,
    );
  }
}

export class InvalidApiKeyException extends AppException {
  constructor() {
    super(
      'La API key provista no es válida',
      'El valor del header x-api-key no coincide con la clave configurada en el servidor',
      'La API key proporcionada es incorrecta. Verifica las credenciales e intenta nuevamente.',
      'error.auth.invalid_api_key',
      HttpStatus.UNAUTHORIZED,
    );
  }
}

export class ApiKeyNotConfiguredException extends AppException {
  constructor() {
    super(
      'La API key no está configurada en el servidor',
      'La variable de entorno API_KEY no tiene valor. El servidor no puede autenticar solicitudes.',
      'El servicio no está disponible en este momento por un problema de configuración interna.',
      'error.auth.not_configured',
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }
}
