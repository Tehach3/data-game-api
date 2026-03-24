import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, ValidateNested } from 'class-validator';
import { JuegoDto } from './juego.dto';
import { JugadorDto } from './jugador.dto';

export class CreateMatchDto {
  @ApiProperty({ type: JugadorDto, description: 'Datos personales del jugador' })
  @ValidateNested()
  @Type(() => JugadorDto)
  @IsNotEmpty({ message: 'Los datos del jugador son obligatorios' })
  readonly jugador: JugadorDto;

  @ApiProperty({ type: JuegoDto, description: 'Resultados de la partida' })
  @ValidateNested()
  @Type(() => JuegoDto)
  @IsNotEmpty({ message: 'Los datos del juego son obligatorios' })
  readonly juego: JuegoDto;
}
