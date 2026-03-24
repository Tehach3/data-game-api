import { ApiProperty } from '@nestjs/swagger';
import { EventStatus } from '../schemas/event-session.schema';

/**
 * Respuesta exitosa de los endpoints de apertura y cierre de eventos.
 */
export class EventSessionResponseDto {
  @ApiProperty({
    description: 'Mensaje descriptivo del resultado de la operación.',
    example: 'Evento abierto correctamente',
  })
  readonly mensaje: string;

  @ApiProperty({
    description: 'Nombre del evento registrado en la sesión.',
    example: 'Evento Bogotá 2026',
  })
  readonly nombreEvento: string;

  @ApiProperty({
    description: 'Fecha y hora de apertura del evento en formato ISO 8601 (RFC 3339).',
    example: '2026-03-23T15:30:00.000Z',
  })
  readonly fechaInicio: string;

  @ApiProperty({
    description: 'Estado actual del evento.',
    enum: EventStatus,
    example: EventStatus.OPEN,
  })
  readonly estado: EventStatus;
}
