import { Injectable } from '@nestjs/common';
import { MatchEventInput, MatchStatus } from '../../matches/matches.types';
import {
  ExternalMatchSnapshot,
  LiveFetchOptions,
  LiveScoreProvider,
} from '../live-sync.types';
import { resolveExternalTeam } from './team-mapper';

interface ApiFootballFixtureItem {
  fixture?: {
    id?: number;
    date?: string;
    venue?: { name?: string };
    status?: { short?: string; elapsed?: number | null; extra?: number | null };
  };
  league?: {
    id?: number;
    name?: string;
    season?: number;
    round?: string;
  };
  teams?: {
    home?: { id?: number; name?: string };
    away?: { id?: number; name?: string };
  };
  goals?: {
    home?: number | null;
    away?: number | null;
  };
  events?: Array<{
    time?: { elapsed?: number; extra?: number | null };
    team?: { id?: number };
    player?: { name?: string };
    type?: string;
    detail?: string;
  }>;
}

interface ApiFootballResponse {
  errors?: Record<string, string> | string[];
  response?: ApiFootballFixtureItem[];
}

@Injectable()
export class ApiFootballProvider implements LiveScoreProvider {
  readonly id = 'api-football' as const;
  readonly label = 'API-Football v3 (api-sports.io)';
  readonly requiresApiKey = true;
  readonly coverage = 'O‘zbekiston Superligasi (ID 369), Pro Liga va 1000+ jonli liga';

  private getApiKey(): string | undefined {
    return process.env.API_FOOTBALL_KEY?.trim() || undefined;
  }

  isConfigured(): boolean {
    return Boolean(this.getApiKey());
  }

  private mapStatus(short?: string): MatchStatus {
    const s = (short || '').toUpperCase();
    if (['FT', 'AET', 'PEN'].includes(s)) return 'FINISHED';
    if (s === 'HT') return 'HALFTIME';
    if (['1H', '2H', 'ET', 'BT', 'P', 'LIVE', 'INT'].includes(s)) return 'LIVE';
    if (s === 'PST') return 'POSTPONED';
    if (['CANC', 'ABD', 'AWD', 'WO'].includes(s)) return 'CANCELLED';
    return 'SCHEDULED';
  }

  private parseRound(round?: string): number {
    const m = (round || '').match(/\d+/);
    return m ? Math.max(1, Number(m[0])) : 1;
  }

  parseResponse(payload: ApiFootballResponse): ExternalMatchSnapshot[] {
    if (!Array.isArray(payload?.response)) {
      return [];
    }

    const snapshots: ExternalMatchSnapshot[] = [];

    for (const item of payload.response) {
      const fId = item.fixture?.id;
      const homeName = item.teams?.home?.name;
      const awayName = item.teams?.away?.name;
      if (!fId || !homeName || !awayName) continue;

      const status = this.mapStatus(item.fixture?.status?.short);
      const leagueId = item.league?.id;
      const competition =
        leagueId === 369
          ? 'Superliga'
          : leagueId === 370
            ? 'Pro Liga'
            : leagueId === 371
              ? 'O‘zbekiston Kubogi'
              : item.league?.name || 'Superliga';

      const matchId = `af-${fId}`;
      const events: MatchEventInput[] = [];
      if (Array.isArray(item.events)) {
        item.events.forEach((ev, idx) => {
          if (ev.type !== 'Goal') return;
          const side =
            ev.team?.id === item.teams?.home?.id
              ? 'home'
              : ev.team?.id === item.teams?.away?.id
                ? 'away'
                : undefined;
          if (!side) return;
          const detail = (ev.detail || '').toLowerCase();
          events.push({
            eventId: `${matchId}-ev-${idx + 1}`,
            source: 'api-football',
            matchId,
            minute: Math.max(0, Math.min(130, ev.time?.elapsed || 1)),
            extra: Math.max(0, Math.min(30, ev.time?.extra || 0)),
            kind: detail.includes('own')
              ? 'OWN_GOAL'
              : detail.includes('penalty')
                ? 'PENALTY_GOAL'
                : 'GOAL',
            team: side,
            player: ev.player?.name,
          });
        });
      }

      snapshots.push({
        id: matchId,
        competition,
        season: String(item.league?.season || '2026'),
        round: this.parseRound(item.league?.round),
        kickoffAt: item.fixture?.date || new Date().toISOString(),
        stadium: item.fixture?.venue?.name || 'Markaziy stadion',
        homeTeam: resolveExternalTeam(homeName),
        awayTeam: resolveExternalTeam(awayName),
        homeScore: item.goals?.home ?? 0,
        awayScore: item.goals?.away ?? 0,
        status,
        minute: item.fixture?.status?.elapsed ?? (status === 'FINISHED' ? 90 : 0),
        extra: item.fixture?.status?.extra ?? 0,
        events,
        provider: this.id,
      });
    }

    return snapshots;
  }

  async fetchMatches(options?: LiveFetchOptions): Promise<ExternalMatchSnapshot[]> {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      throw new Error('API_FOOTBALL_KEY muhit o‘zgaruvchisi sozlanmagan');
    }

    const baseUrl =
      process.env.API_FOOTBALL_BASE_URL?.trim() ||
      'https://v3.football.api-sports.io';
    const league =
      options?.league?.trim() ||
      process.env.API_FOOTBALL_LEAGUE_ID?.trim() ||
      '369';
    const season =
      options?.season?.trim() ||
      process.env.API_FOOTBALL_SEASON?.trim() ||
      '2026';

    const query =
      league.toLowerCase() === 'live'
        ? 'live=all'
        : `league=${encodeURIComponent(league)}&season=${encodeURIComponent(season)}`;

    const res = await fetch(`${baseUrl}/fixtures?${query}`, {
      headers: {
        'x-apisports-key': apiKey,
        Accept: 'application/json',
      },
      signal: options?.signal,
    });

    if (!res.ok) {
      throw new Error(`API-Football HTTP ${res.status}`);
    }

    const payload = (await res.json()) as ApiFootballResponse;
    return this.parseResponse(payload);
  }
}
