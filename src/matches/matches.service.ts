import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { MongoBulkWriteError } from 'mongodb';
import { Match, MatchDocument } from './schemas/match.schema';
import {
  EventSession,
  EventSessionDocument,
} from '../events/schemas/event-session.schema';
import { CreateMatchDto } from './dto/create-match.dto';
import { BulkMatchResponseDto } from './dto/bulk-match-response.dto';

@Injectable()
export class MatchesService {
  private readonly logger = new Logger(MatchesService.name);

  constructor(
    @InjectModel(Match.name)
    private readonly matchModel: Model<MatchDocument>,
    @InjectModel(EventSession.name)
    private readonly eventSessionModel: Model<EventSessionDocument>,
  ) {}

  async createMatch(
    dto: CreateMatchDto,
    activeSession: EventSessionDocument,
  ): Promise<MatchDocument> {
    const match = new this.matchModel({
      session: {
        id: activeSession._id,
        nombreEvento: activeSession.nombreEvento,
      },
      jugador: dto.jugador,
      juego: dto.juego,
      createdAt: new Date(),
    });

    const saved = await match.save();

    await this.eventSessionModel.findByIdAndUpdate(activeSession._id, {
      $inc: { 'metadata.totalMatches': 1 },
    });

    return saved;
  }

  async bulkCreateMatches(
    dtos: CreateMatchDto[],
    activeSession: EventSessionDocument,
  ): Promise<BulkMatchResponseDto> {
    const documents = dtos.map((dto) => ({
      session: {
        id: activeSession._id,
        nombreEvento: activeSession.nombreEvento,
      },
      jugador: dto.jugador,
      juego: dto.juego,
      createdAt: new Date(),
    }));

    try {
      const inserted = await this.matchModel.insertMany(documents, {
        ordered: false,
      });

      await this.eventSessionModel.findByIdAndUpdate(activeSession._id, {
        $inc: { 'metadata.totalMatches': inserted.length },
      });

      return { insertados: inserted.length, fallidos: 0 };
    } catch (err) {
      if (err instanceof MongoBulkWriteError) {
        const insertados = err.result.insertedCount;
        const fallidos = dtos.length - insertados;

        this.logger.warn(
          `Bulk insert parcial: ${insertados} insertados, ${fallidos} fallidos`,
        );

        await this.eventSessionModel.findByIdAndUpdate(activeSession._id, {
          $inc: { 'metadata.totalMatches': insertados },
        });

        return { insertados, fallidos };
      }

      throw err;
    }
  }
}
