import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { EventsService } from './events.service';
import { CloseEventDto } from './dto/close-event.dto';
import { EventSessionResponseDto } from './dto/event-session-response.dto';
import { OpenEventDto } from './dto/open-event.dto';

@ApiTags('Eventos')
@ApiSecurity('x-api-key')
@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Post('open')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Abrir un evento',
    description:
      'Crea una nueva sesión de evento con estado `OPEN`. ' +
      'Solo puede existir una sesión activa a la vez. ' +
      'Si ya hay un evento abierto se retorna `409 Conflict`.',
  })
  @ApiResponse({
    status: 200,
    description: 'Evento abierto exitosamente.',
    type: EventSessionResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'API key ausente, vacía o incorrecta.',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Ya existe un evento con estado OPEN.',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 422,
    description: 'El body no superó la validación (nombreEvento requerido).',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 503,
    description: 'Sin conexión a la base de datos.',
    type: ErrorResponseDto,
  })
  async openEvent(@Body() dto: OpenEventDto): Promise<EventSessionResponseDto> {
    const session = await this.eventsService.openEvent(dto);

    return {
      mensaje: 'Evento abierto correctamente',
      nombreEvento: session.nombreEvento,
      fechaInicio: session.fechaInicio.toISOString(),
      estado: session.estado,
    };
  }

  @Post('close')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Cerrar un evento',
    description:
      'Cierra la sesión identificada por `sessionId` estableciendo su estado a `CLOSED` ' +
      'y registrando la `fechaFin`. Una vez cerrado, el evento no puede reabrirse. ' +
      'Al cerrar se dispara el proceso de refinamiento ETL.',
  })
  @ApiResponse({
    status: 200,
    description: 'Evento cerrado exitosamente.',
    type: EventSessionResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'API key ausente, vacía o incorrecta.',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'No existe ningún evento con el sessionId proporcionado.',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'El evento ya se encuentra cerrado.',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 422,
    description: 'El body no superó la validación (sessionId requerido y debe ser un ObjectId válido).',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 503,
    description: 'Sin conexión a la base de datos.',
    type: ErrorResponseDto,
  })
  async closeEvent(@Body() dto: CloseEventDto): Promise<EventSessionResponseDto> {
    const session = await this.eventsService.closeEvent(dto);

    return {
      mensaje: 'Evento cerrado correctamente',
      nombreEvento: session.nombreEvento,
      fechaInicio: session.fechaInicio.toISOString(),
      estado: session.estado,
    };
  }
}
