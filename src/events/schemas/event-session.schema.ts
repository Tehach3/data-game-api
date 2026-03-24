import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type EventSessionDocument = HydratedDocument<EventSession>;

export enum EventStatus {
  OPEN = 'OPEN',
  CLOSED = 'CLOSED',
}

@Schema({ collection: 'EventSessions', timestamps: false })
export class EventSession {
  @Prop({ required: true })
  nombreEvento: string;

  @Prop({ type: String, enum: EventStatus, required: true })
  estado: EventStatus;

  @Prop({ type: Date, default: () => new Date() })
  fechaInicio: Date;

  @Prop({ type: Date, default: null })
  fechaFin: Date | null;

  @Prop({
    type: { totalMatches: { type: Number, default: 0 } },
    default: () => ({ totalMatches: 0 }),
  })
  metadata: { totalMatches: number };
}

export const EventSessionSchema = SchemaFactory.createForClass(EventSession);
