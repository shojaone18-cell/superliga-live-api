import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  MessageEvent,
  Param,
  Post,
  Query,
  Sse,
  UseGuards,
} from '@nestjs/common';
import { interval, map, merge, Observable } from 'rxjs';
import { ApiKeyGuard } from '../auth/api-key.guard';
import { CreateMatchDto } from './dto/create-match.dto';
import { IngestEventDto } from './dto/ingest-event.dto';
import { MatchesService } from './matches.service';
import { MatchStatus } from './matches.types';

const VALID_STATUSES: MatchStatus[] = [
  'SCHEDULED',
  'LIVE',
  'HALFTIME',
  'FINISHED',
  'POSTPONED',
  'CANCELLED',
];

@Controller('matches')
export class MatchesController {
  constructor(private readonly matches: MatchesService) {}

  @Get('competitions')
  @Header('Cache-Control', 'no-store')
  listCompetitions() {
    return this.matches.listCompetitions();
  }

  @Get('teams')
  @Header('Cache-Control', 'no-store')
  listTeams() {
    return this.matches.listTeams();
  }

  @Sse('stream')
  stream(): Observable<MessageEvent> {
    const live$ = this.matches.getUpdatesStream().pipe(
      map((update): MessageEvent => ({
        type: 'match-update',
        data: update,
      })),
    );
    const heartbeat$ = interval(25_000).pipe(
      map((): MessageEvent => ({
        type: 'ping',
        data: { timestamp: new Date().toISOString() },
      })),
    );
    return merge(live$, heartbeat$);
  }

  @Get()
  @Header('Cache-Control', 'no-store')
  list(
    @Query('competition') competition?: unknown,
    @Query('season') season?: unknown,
    @Query('status') status?: unknown,
    @Query('teamId') teamId?: unknown,
  ) {
    if (competition !== undefined && typeof competition !== 'string') {
      throw new BadRequestException('competition bitta satr bo‘lishi kerak');
    }
    if (season !== undefined && typeof season !== 'string') {
      throw new BadRequestException('season bitta satr bo‘lishi kerak');
    }
    if (teamId !== undefined && typeof teamId !== 'string') {
      throw new BadRequestException('teamId bitta satr bo‘lishi kerak');
    }

    let parsedStatus: MatchStatus | undefined;
    if (status !== undefined) {
      if (typeof status !== 'string') {
        throw new BadRequestException('status bitta satr bo‘lishi kerak');
      }
      const upper = status.trim().toUpperCase() as MatchStatus;
      if (upper && !VALID_STATUSES.includes(upper)) {
        throw new BadRequestException(
          `Noto‘g‘ri status qiymati. Ruxsat etilgan: ${VALID_STATUSES.join(', ')}`,
        );
      }
      parsedStatus = upper || undefined;
    }

    return this.matches.listMatches({
      competition: competition?.trim() || undefined,
      season: season?.trim() || undefined,
      status: parsedStatus,
      teamId: teamId?.trim() || undefined,
    });
  }

  @Get(':id')
  @Header('Cache-Control', 'no-store')
  getOne(@Param('id') id: string) {
    return this.matches.findById(id);
  }

  @Post()
  @UseGuards(ApiKeyGuard)
  create(@Body() dto: CreateMatchDto) {
    return this.matches.createMatch(dto);
  }

  @Post('events')
  @HttpCode(HttpStatus.OK)
  @UseGuards(ApiKeyGuard)
  ingest(@Body() dto: IngestEventDto) {
    return this.matches.ingest(dto);
  }

  @Post('reset')
  @HttpCode(HttpStatus.OK)
  @UseGuards(ApiKeyGuard)
  reset() {
    return this.matches.resetToSeed();
  }
}
