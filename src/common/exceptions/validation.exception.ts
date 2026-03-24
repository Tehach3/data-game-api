import { HttpStatus } from '@nestjs/common';
import { ValidationError } from 'class-validator';
import { AppException } from './app.exception';

export class ValidationException extends AppException {
  constructor(errors: ValidationError[]) {
    const detalle = errors
      .map((e) => {
        const constraints = Object.values(e.constraints ?? {}).join(', ');
        return `${e.property}: ${constraints}`;
      })
      .join(' | ');

    super(
      'Los datos enviados no superaron la validación',
      detalle,
      'Hay errores en los datos enviados. Revisa los campos requeridos e intenta nuevamente.',
      'error.validation.invalid_data',
      HttpStatus.UNPROCESSABLE_ENTITY,
    );
  }
}
