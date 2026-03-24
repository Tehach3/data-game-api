import { Injectable, ParseArrayPipe } from '@nestjs/common';
import { CreateMatchDto } from '../dto/create-match.dto';
import { ValidationException } from '../../common/exceptions';

/**
 * Extiende ParseArrayPipe para reutilizar el formato de error
 * unificado del sistema cuando el body no es un array valido.
 */
@Injectable()
export class ParseMatchArrayPipe extends ParseArrayPipe {
  constructor() {
    super({
      items: CreateMatchDto,
      exceptionFactory: (errors) => {
        if (typeof errors === 'string') {
          return new ValidationException([
            { property: 'body', constraints: { isArray: errors } } as any,
          ]);
        }
        return new ValidationException(errors);
      },
    });
  }
}
