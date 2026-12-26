import { Injectable } from '@nestjs/common';
import { MatchStatus } from '../../matches/matches.types';
import {
  ExternalMatchSnapshot,
  LiveFetchOptions,
  LiveScoreProvider,
} from '../live-sync.types';
import { resolveExternalTeam } from './team-mapper';

interface FootballDataMatch {
  id?: number;
  utcDate?: string;
  status?: string;
  matchday?: number;
  minute?: number;
  competition?: { name?: string };
  season?: { startDate?: string };
  venue?: string;
  homeTeam?: { name?: string; shortName?: string; tla?: string };
  awayTeam?: { name?: string; shortName?: string; tla?: string };
  score?: {
    fullTime?: { home?: number | null; away?: number | null };
  };
}

interface FootballDataResponse {
  matches?: FootballDataMatch[];
}

@Injectable()
export class FootballDataProvider implements LiveScoreProvider {
  readonly id = 'football-data' as const;
  readonly label = 'Football-Data.org v4';
  readonly requiresApiKey = true;
  readonly coverage = 'Yevropa top-5 ligalari va UEFA Chempionlar Ligasi (v4)';

  private getApiKey(): string | undefined {
    return process.env.FOOTBALL_DATA_API_KEY?.trim() || undefined;
  }

  isConfigured(): boolean {
    return Boolean(this.getApiKey());
  }

  private mapStatus(raw?: string): MatchStatus {
    switch ((raw || '').toUpperCase()) {
      case 'IN_PLAY':
        return 'LIVE';
      case 'PAUSED':
        return 'HALFTIME';
      case 'FINISHED':
        return 'FINISHED';
      case 'POSTPONED':
        return 'POSTPONED';
      case 'CANCELLED':
      case 'SUSPENDED':
        return 'CANCELLED';
      default:
        return 'SCHEDULED';
    }
  }

  parseResponse(payload: FootballDataResponse): ExternalMatchSnapshot[] {
    if (!Array.isArray(payload?.matches)) {
      return [];
    }

    const snapshots: ExternalMatchSnapshot[] = [];

    for (const m of payload.matches) {
      const homeName = m.homeTeam?.shortName || m.homeTeam?.name;
      const awayName = m.awayTeam?.shortName || m.awayTeam?.name;
      if (!m.id || !homeName || !awayName) continue;

      const status = this.mapStatus(m.status);
      const seasonYear = m.season?.startDate?.slice(0, 4) || '2026';

      snapshots.push({
        id: `fd-${m.id}`,
        competition: m.competition?.name || 'Premier League',
        season: seasonYear,
        round: m.matchday || 1,
        kickoffAt: m.utcDate || new Date().toISOString(),
        stadium: m.venue || 'Stadion',
        homeTeam: resolveExternalTeam(homeName, { shortName: m.homeTeam?.tla }),
        awayTeam: resolveExternalTeam(awayName, { shortName: m.awayTeam?.tla }),
        homeScore: m.score?.fullTime?.home ?? 0,
        awayScore: m.score?.fullTime?.away ?? 0,
        status,
        minute: m.minute ?? (status === 'FINISHED' ? 90 : status === 'HALFTIME' ? 45 : 0),
        extra: 0,
        provider: this.id,
      });
    }

    return snapshots;
  }

  async fetchMatches(options?: LiveFetchOptions): Promise<ExternalMatchSnapshot[]> {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      throw new Error('FOOTBALL_DATA_API_KEY muhit o‘zgaruvchisi sozlanmagan');
    }

    const competition = options?.league?.trim();
    const url = competition
      ? `https://api.football-data.org/v4/competitions/${encodeURIComponent(competition)}/matches`
      : 'https://api.football-data.org/v4/matches';

    const res = await fetch(url, {
      headers: {
        'X-Auth-Token': apiKey,
        Accept: 'application/json',
      },
      signal: options?.signal,
    });

    if (!res.ok) {
      throw new Error(`Football-Data.org HTTP ${res.status}`);
    }

    const payload = (await res.json()) as FootballDataResponse;
    return this.parseResponse(payload);
  }
}
