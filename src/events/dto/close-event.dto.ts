import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsNotEmpty } from 'class-validator';

export class CloseEventDto {
  @ApiProperty({
    description: 'ObjectId de MongoDB correspondiente a la sesión que se desea cerrar.',
    example: '661f1b2c3d4e5f6a7b8c9d0e',
  })
  @IsMongoId({ message: 'sessionId debe ser un ObjectId válido' })
  @IsNotEmpty({ message: 'El sessionId es obligatorio' })
  readonly sessionId: string;
}
