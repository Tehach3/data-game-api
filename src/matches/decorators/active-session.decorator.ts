import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';
import { EventSessionDocument } from '../../events/schemas/event-session.schema';

export const ActiveSession = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): EventSessionDocument => {
    const request = ctx.switchToHttp().getRequest<Request>();
    return request['activeSession'] as EventSessionDocument;
  },
);
