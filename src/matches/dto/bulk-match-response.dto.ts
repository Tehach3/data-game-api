import { ApiProperty } from '@nestjs/swagger';

export class BulkMatchResponseDto {
  @ApiProperty({
    example: 47,
    description: 'Cantidad de partidas insertadas exitosamente',
  })
  readonly insertados: number;

  @ApiProperty({
    example: 2,
    description: 'Cantidad de partidas que fallaron durante la insercion',
  })
  readonly fallidos: number;
}
