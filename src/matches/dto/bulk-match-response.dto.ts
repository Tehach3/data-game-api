import { ApiProperty } from '@nestjs/swagger';
import { CreateMatchDto } from './create-match.dto';

export class BulkMatchErrorDto {
  @ApiProperty({
    example: 3,
    description:
      'Posicion del elemento en el array original (base 0). ' +
      'Usar este indice para identificar cual partida fallo.',
  })
  readonly indice: number;

  @ApiProperty({
    example: 'Registro duplicado: ya existe una partida con estos datos',
    description: 'Descripcion del motivo del fallo.',
  })
  readonly motivo: string;

  @ApiProperty({
    type: CreateMatchDto,
    description:
      'Datos originales de la partida que fallo. ' +
      'Puede usarse directamente para construir el payload de reintento.',
  })
  readonly partida: CreateMatchDto;
}

export class BulkMatchResponseDto {
  @ApiProperty({ example: 47, description: 'Cantidad de partidas insertadas exitosamente' })
  readonly insertados: number;

  @ApiProperty({ example: 2, description: 'Cantidad de partidas que fallaron' })
  readonly fallidos: number;

  @ApiProperty({
    type: [BulkMatchErrorDto],
    description:
      'Detalle de cada partida que fallo: indice en el array original, ' +
      'motivo del error y datos originales para reintento. ' +
      'Vacio cuando fallidos es 0.',
  })
  readonly errores: BulkMatchErrorDto[];
}
