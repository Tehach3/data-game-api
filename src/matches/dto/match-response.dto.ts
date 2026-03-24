import { ApiProperty } from '@nestjs/swagger';
import { JuegoDto } from './juego.dto';
import { JugadorDto } from './jugador.dto';

class SessionInfoDto {
  @ApiProperty({ example: '661f1b2c3d4e5f6a7b8c9d0e', description: 'ObjectId de la sesion activa' })
  readonly id: string;

  @ApiProperty({ example: 'Evento Bogotá 2026', description: 'Nombre del evento desnormalizado' })
  readonly nombreEvento: string;
}

export class MatchResponseDto {
  @ApiProperty({ example: '662a3d1e4f5b6c7d8e9f0a1b', description: 'ObjectId del documento creado' })
  readonly _id: string;

  @ApiProperty({ type: SessionInfoDto, description: 'Datos de la sesion al momento del registro' })
  readonly session: SessionInfoDto;

  @ApiProperty({ type: JugadorDto, description: 'Datos del jugador' })
  readonly jugador: JugadorDto;

  @ApiProperty({ type: JuegoDto, description: 'Resultados de la partida' })
  readonly juego: JuegoDto;

  @ApiProperty({
    example: '2026-03-23T15:30:00.000Z',
    description: 'Fecha de insercion en formato ISO 8601',
  })
  readonly createdAt: string;
}
