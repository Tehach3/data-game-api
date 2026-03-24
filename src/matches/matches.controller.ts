import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  ParseArrayPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { SessionGuard } from './guards/session.guard';
import { ActiveSession } from './decorators/active-session.decorator';
import { ParseMatchArrayPipe } from './pipes/parse-match-array.pipe';
import { MatchesService } from './matches.service';
import { BulkMatchResponseDto } from './dto/bulk-match-response.dto';
import { CreateMatchDto } from './dto/create-match.dto';
import { MatchResponseDto } from './dto/match-response.dto';
import type { EventSessionDocument } from '../events/schemas/event-session.schema';

@ApiTags('Partidas')
@ApiSecurity('x-api-key')
@UseGuards(SessionGuard)
@Controller('matches')
export class MatchesController {
  constructor(private readonly matchesService: MatchesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Registrar una partida',
    description:
      'Registra una única partida asociada a la sesión de evento activa. ' +
      'Requiere que exista un evento con estado `OPEN`. ' +
      'Los datos de sesión se obtienen internamente del sistema.',
  })
  @ApiResponse({
    status: 201,
    description: 'Partida registrada exitosamente.',
    type: MatchResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'API key ausente o incorrecta.',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'No existe ningún evento activo.',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 422,
    description: 'Los datos del body no superaron la validación.',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 503,
    description: 'Sin conexión a la base de datos.',
    type: ErrorResponseDto,
  })
  async createMatch(
    @Body() dto: CreateMatchDto,
    @ActiveSession() session: EventSessionDocument,
  ): Promise<MatchResponseDto> {
    const match = await this.matchesService.createMatch(dto, session);

    return {
      _id: match._id.toString(),
      session: {
        id: match.session.id.toString(),
        nombreEvento: match.session.nombreEvento,
      },
      jugador: match.jugador,
      juego: match.juego,
      createdAt: match.createdAt.toISOString(),
    };
  }

  @Post('bulk')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Registrar partidas en lote (modo offline)',
    description:
      'Inserta un lote de partidas almacenadas localmente durante periodos sin conexion. ' +
      'Cada elemento del array es validado individualmente. ' +
      'Usa `insertMany` con `ordered: false`: los fallos individuales no detienen el resto del lote. ' +
      'Retorna el conteo de insertados y fallidos. El array debe contener al menos una partida.',
  })
  @ApiBody({ type: [CreateMatchDto], description: 'Array de partidas a insertar' })
  @ApiResponse({
    status: 200,
    description: 'Lote procesado. Retorna conteo de insertados y fallidos.',
    type: BulkMatchResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'API key ausente o incorrecta.',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'No existe ningun evento activo.',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 422,
    description: 'El array esta vacio o algun elemento no supero la validacion.',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 503,
    description: 'Sin conexion a la base de datos.',
    type: ErrorResponseDto,
  })
  async bulkCreateMatches(
    @Body(ParseMatchArrayPipe)
    dtos: CreateMatchDto[],
    @ActiveSession() session: EventSessionDocument,
  ): Promise<BulkMatchResponseDto> {
    return this.matchesService.bulkCreateMatches(dtos, session);
  }
}
