import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Request } from 'express';
import {
  EventSession,
  EventSessionDocument,
  EventStatus,
} from '../../events/schemas/event-session.schema';
import { NoActiveSessionException } from '../../common/exceptions';

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    @InjectModel(EventSession.name)
    private readonly eventSessionModel: Model<EventSessionDocument>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();

    const activeSession = await this.eventSessionModel
      .findOne({ estado: EventStatus.OPEN })
      .exec();

    if (!activeSession) {
      throw new NoActiveSessionException();
    }

    request['activeSession'] = activeSession;

    return true;
  }
}
