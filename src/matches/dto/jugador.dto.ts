import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, Matches } from 'class-validator';

export class JugadorDto {
  @ApiProperty({ example: 'Juan', description: 'Nombre del jugador' })
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  readonly nombre: string;

  @ApiProperty({ example: 'Pérez', description: 'Apellido del jugador' })
  @IsString()
  @IsNotEmpty({ message: 'El apellido es obligatorio' })
  readonly apellido: string;

  @ApiProperty({ example: '3001234567', description: 'Número de teléfono del jugador' })
  @IsString()
  @IsNotEmpty({ message: 'El teléfono es obligatorio' })
  @Matches(/^[0-9+\-\s()]{7,20}$/, {
    message: 'El teléfono debe contener entre 7 y 20 caracteres numéricos',
  })
  readonly telefono: string;

  @ApiProperty({ example: 'juan.perez@email.com', description: 'Correo electrónico del jugador' })
  @IsEmail({}, { message: 'El correo debe ser una dirección de email válida' })
  @IsNotEmpty({ message: 'El correo es obligatorio' })
  readonly correo: string;

  @ApiProperty({ example: 'Bogotá', description: 'Ciudad de residencia del jugador' })
  @IsString()
  @IsNotEmpty({ message: 'La ciudad es obligatoria' })
  readonly ciudad: string;
}
