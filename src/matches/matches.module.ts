import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Match, MatchSchema } from './schemas/match.schema';
import {
  EventSession,
  EventSessionSchema,
} from '../events/schemas/event-session.schema';
import { SessionGuard } from './guards/session.guard';
import { ParseMatchArrayPipe } from './pipes/parse-match-array.pipe';
import { MatchesController } from './matches.controller';
import { MatchesService } from './matches.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Match.name, schema: MatchSchema },
      // EventSession se registra aqui para que SessionGuard pueda inyectarlo
      { name: EventSession.name, schema: EventSessionSchema },
    ]),
  ],
  controllers: [MatchesController],
  providers: [MatchesService, SessionGuard, ParseMatchArrayPipe],
})
export class MatchesModule {}
