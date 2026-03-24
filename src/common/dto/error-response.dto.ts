import { ApiProperty } from '@nestjs/swagger';

/**
 * Representa el formato uniforme de error que retorna la API
 * en cualquier escenario de fallo (4xx / 5xx).
 */
export class ErrorResponseDto {
  @ApiProperty({
    description: 'Identificador único de la ocurrencia del error. Usar para cruzar con logs.',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  readonly errorId: string;

  @ApiProperty({ description: 'Código HTTP del error.', example: 409 })
  readonly statusCode: number;

  @ApiProperty({
    description: 'Mensaje técnico que describe el error para el desarrollador.',
    example: 'Ya existe un evento con estado OPEN: "Evento Bogotá 2026"',
  })
  readonly mensaje: string;

  @ApiProperty({
    description: 'Explicación detallada de la causa del error.',
    example: 'Solo puede haber una sesión activa a la vez. Cierra el evento actual antes de abrir uno nuevo.',
  })
  readonly detalle: string;

  @ApiProperty({
    description: 'Mensaje claro destinado a mostrarse al usuario final. Configurable en messages.properties.',
    example: 'No es posible abrir un nuevo evento. Ya hay uno en curso.',
  })
  readonly clientMessage: string;

  @ApiProperty({
    description: 'Fecha y hora de la request en formato ISO 8601 (RFC 3339).',
    example: '2026-03-23T15:30:00.000Z',
  })
  readonly timestamp: string;

  @ApiProperty({
    description: 'Método HTTP y ruta del endpoint que recibió la solicitud.',
    example: 'POST /api/v1/events/open',
  })
  readonly endpoint: string;
}
