import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  EventSession,
  EventSessionDocument,
  EventStatus,
} from './schemas/event-session.schema';
import { OpenEventDto } from './dto/open-event.dto';
import { CloseEventDto } from './dto/close-event.dto';
import {
  EventAlreadyClosedException,
  EventAlreadyOpenException,
  EventNotFoundException,
} from '../common/exceptions';

@Injectable()
export class EventsService {
  constructor(
    @InjectModel(EventSession.name)
    private readonly eventSessionModel: Model<EventSessionDocument>,
  ) {}

  async openEvent(dto: OpenEventDto): Promise<EventSessionDocument> {
    const existing = await this.eventSessionModel
      .findOne({ estado: EventStatus.OPEN })
      .exec();

    if (existing) {
      throw new EventAlreadyOpenException(existing.nombreEvento);
    }

    const session = new this.eventSessionModel({
      nombreEvento: dto.nombreEvento,
      estado: EventStatus.OPEN,
      fechaInicio: new Date(),
      fechaFin: null,
      metadata: { totalMatches: 0 },
    });

    return session.save();
  }

  async closeEvent(dto: CloseEventDto): Promise<EventSessionDocument> {
    const session = await this.eventSessionModel
      .findById(dto.sessionId)
      .exec();

    if (!session) {
      throw new EventNotFoundException(dto.sessionId);
    }

    if (session.estado === EventStatus.CLOSED) {
      throw new EventAlreadyClosedException(session.nombreEvento);
    }

    session.estado = EventStatus.CLOSED;
    session.fechaFin = new Date();

    return session.save();
  }
}
