import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class OpenEventDto {
  @ApiProperty({
    description: 'Nombre identificador del evento a abrir. Debe ser único entre eventos activos.',
    example: 'Evento Bogotá 2026',
  })
  @IsString()
  @IsNotEmpty({ message: 'El nombre del evento es obligatorio' })
  readonly nombreEvento: string;
}
