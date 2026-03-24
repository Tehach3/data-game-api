import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import {
  ApiKeyNotConfiguredException,
  EmptyApiKeyException,
  InvalidApiKeyException,
} from '../../common/exceptions';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly cfg: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();

    const swaggerPath = this.cfg.get<string>('swagger.path') ?? 'docs';
    if (request.path.startsWith(`/${swaggerPath}`)) {
      return true;
    }

    const provided = request.headers['x-api-key'];
    const expected = this.cfg.get<string>('security.apiKey');

    if (!expected) {
      throw new ApiKeyNotConfiguredException();
    }

    if (!provided) {
      throw new EmptyApiKeyException();
    }

    if (provided !== expected) {
      throw new InvalidApiKeyException();
    }

    return true;
  }
}
