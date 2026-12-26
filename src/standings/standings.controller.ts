import {
  BadRequestException,
  Controller,
  Get,
  Header,
  Query,
} from '@nestjs/common';
import { StandingsService } from './standings.service';
import { StandingsRow, TopScorerRow } from './standings.types';

const SEASON_PATTERN = /^\d{4}(-\d{4})?$/;

@Controller('standings')
export class StandingsController {
  constructor(private readonly standings: StandingsService) {}

  private parseCompetitionQuery(
    competition?: unknown,
    season?: unknown,
    includeLive?: unknown,
  ): { competition: string; season?: string; includeLive: boolean } {
    if (competition === undefined || competition === null) {
      throw new BadRequestException('competition parametri kerak');
    }
    if (typeof competition !== 'string') {
      throw new BadRequestException(
        'competition parametri bitta satr bo‘lishi kerak',
      );
    }

    const normalized = competition.trim();
    if (!normalized) {
      throw new BadRequestException('competition parametri kerak');
    }
    if (normalized.length > 80) {
      throw new BadRequestException(
        'competition parametri 80 belgidan oshmasligi kerak',
      );
    }

    let parsedSeason: string | undefined;
    if (season !== undefined && season !== null && season !== '') {
      if (typeof season !== 'string') {
        throw new BadRequestException(
          'season parametri bitta satr bo‘lishi kerak',
        );
      }
      const trimmedSeason = season.trim();
      if (trimmedSeason && !SEASON_PATTERN.test(trimmedSeason)) {
        throw new BadRequestException(
          'season 2026 yoki 2025-2026 formatida bo‘lishi kerak',
        );
      }
      parsedSeason = trimmedSeason || undefined;
    }

    let parsedIncludeLive = false;
    if (includeLive !== undefined && includeLive !== null && includeLive !== '') {
      if (typeof includeLive !== 'string') {
        throw new BadRequestException(
          'includeLive parametri true yoki false bo‘lishi kerak',
        );
      }
      const lower = includeLive.trim().toLowerCase();
      if (lower === 'true' || lower === '1') {
        parsedIncludeLive = true;
      } else if (lower === 'false' || lower === '0') {
        parsedIncludeLive = false;
      } else {
        throw new BadRequestException(
          'includeLive parametri true yoki false bo‘lishi kerak',
        );
      }
    }

    return {
      competition: normalized,
      season: parsedSeason,
      includeLive: parsedIncludeLive,
    };
  }

  @Get()
  @Header('Cache-Control', 'no-store')
  get(
    @Query('competition') competition?: unknown,
    @Query('season') season?: unknown,
    @Query('includeLive') includeLive?: unknown,
  ): StandingsRow[] {
    const parsed = this.parseCompetitionQuery(competition, season, includeLive);
    return this.standings.forCompetition(parsed.competition, {
      season: parsed.season,
      includeLive: parsed.includeLive,
    });
  }

  @Get('scorers')
  @Header('Cache-Control', 'no-store')
  scorers(
    @Query('competition') competition?: unknown,
    @Query('season') season?: unknown,
    @Query('includeLive') includeLive?: unknown,
    @Query('limit') limit?: unknown,
  ): TopScorerRow[] {
    const parsed = this.parseCompetitionQuery(
      competition,
      season,
      includeLive ?? 'true',
    );

    let parsedLimit = 15;
    if (limit !== undefined && limit !== null && limit !== '') {
      if (typeof limit !== 'string' || !/^\d+$/.test(limit.trim())) {
        throw new BadRequestException('limit musbat butun son bo‘lishi kerak');
      }
      parsedLimit = Math.max(1, Math.min(50, Number(limit.trim())));
    }

    return this.standings.scorersForCompetition(parsed.competition, {
      season: parsed.season,
      includeLive: parsed.includeLive,
      limit: parsedLimit,
    });
  }
}
