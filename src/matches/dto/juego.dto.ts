import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsNotEmpty, Max, Min } from 'class-validator';

export class JuegoDto {
  @ApiProperty({
    example: 3,
    description: 'Cantidad de respuestas correctas. Valor entero entre 0 y 5.',
    minimum: 0,
    maximum: 5,
  })
  @IsInt({ message: 'respuestasCorrectas debe ser un número entero' })
  @Min(0, { message: 'respuestasCorrectas no puede ser menor a 0' })
  @Max(5, { message: 'respuestasCorrectas no puede ser mayor a 5' })
  @IsNotEmpty({ message: 'respuestasCorrectas es obligatorio' })
  readonly respuestasCorrectas: number;

  @ApiProperty({
    example: 45,
    description: 'Tiempo total de juego en segundos. Debe ser un entero mayor o igual a 0.',
    minimum: 0,
  })
  @IsInt({ message: 'tiempoJuego debe ser un número entero de segundos' })
  @Min(0, { message: 'tiempoJuego no puede ser negativo' })
  @IsNotEmpty({ message: 'tiempoJuego es obligatorio' })
  readonly tiempoJuego: number;

  @ApiProperty({ example: true, description: 'Indica si el jugador ganó el premio 1 (pack)' })
  @IsBoolean({ message: 'ganoPremio1 debe ser un valor booleano' })
  @IsNotEmpty({ message: 'ganoPremio1 es obligatorio' })
  readonly ganoPremio1: boolean;

  @ApiProperty({ example: false, description: 'Indica si el jugador ganó el premio 2 (merch)' })
  @IsBoolean({ message: 'ganoPremio2 debe ser un valor booleano' })
  @IsNotEmpty({ message: 'ganoPremio2 es obligatorio' })
  readonly ganoPremio2: boolean;
}
