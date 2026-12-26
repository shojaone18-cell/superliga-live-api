import { Injectable } from '@nestjs/common';
import { MatchStatus } from '../../matches/matches.types';
import {
  ExternalMatchSnapshot,
  LiveFetchOptions,
  LiveScoreProvider,
} from '../live-sync.types';
import { resolveExternalTeam } from './team-mapper';

interface SportsDbEvent {
  idEvent?: string;
  strLeague?: string;
  strSeason?: string;
  intRound?: string;
  dateEvent?: string;
  strTime?: string;
  strTimestamp?: string;
  strVenue?: string;
  strHomeTeam?: string;
  strAwayTeam?: string;
  intHomeScore?: string | null;
  intAwayScore?: string | null;
  strStatus?: string | null;
  strProgress?: string | null;
}

interface SportsDbResponse {
  events?: SportsDbEvent[] | null;
}

@Injectable()
export class TheSportsDbProvider implements LiveScoreProvider {
  readonly id = 'thesportsdb' as const;
  readonly label = 'TheSportsDB (Uzbekistan Superliga #4794)';
  readonly requiresApiKey = false;
  readonly coverage = 'O‘zbekiston Superligasi (ID 4794) va xalqaro ligalar';

  private getApiKey(): string {
    return process.env.THESPORTSDB_API_KEY?.trim() || '3';
  }

  isConfigured(): boolean {
    return true;
  }

  private mapStatus(rawStatus?: string | null, hasScores?: boolean): MatchStatus {
    const s = (rawStatus || '').trim().toUpperCase();
    if (['FT', 'AET', 'PEN', 'MATCH FINISHED', 'FINISHED'].includes(s)) {
      return 'FINISHED';
    }
    if (s === 'HT' || s === 'HALFTIME') {
      return 'HALFTIME';
    }
    if (s === 'PST' || s === 'POSTPONED') {
      return 'POSTPONED';
    }
    if (s === 'CANC' || s === 'CANCELLED' || s === 'ABD') {
      return 'CANCELLED';
    }
    if (/^\d+('|\+)?$/.test(s) || ['1H', '2H', 'ET', 'LIVE', 'IN PLAY'].includes(s)) {
      return 'LIVE';
    }
    if (s === 'NS' || s === 'NOT STARTED' || s === 'TBD' || !hasScores) {
      return 'SCHEDULED';
    }
    return 'FINISHED';
  }

  private parseMinute(status: MatchStatus, rawProgress?: string | null): number {
    if (status === 'FINISHED') return 90;
    if (status === 'HALFTIME') return 45;
    if (status === 'SCHEDULED') return 0;
    const match = (rawProgress || '').match(/\d+/);
    return match ? Math.min(130, Number(match[0])) : 1;
  }

  parsePayload(
    payload: SportsDbResponse,
    competitionName = 'Superliga',
    fallbackSeason = '2026',
  ): ExternalMatchSnapshot[] {
    if (!Array.isArray(payload?.events)) {
      return [];
    }

    const snapshots: ExternalMatchSnapshot[] = [];

    for (const ev of payload.events) {
      if (!ev.idEvent || !ev.strHomeTeam || !ev.strAwayTeam) {
        continue;
      }

      const homeParsed =
        ev.intHomeScore !== null &&
        ev.intHomeScore !== undefined &&
        ev.intHomeScore !== ''
          ? Number(ev.intHomeScore)
          : null;
      const awayParsed =
        ev.intAwayScore !== null &&
        ev.intAwayScore !== undefined &&
        ev.intAwayScore !== ''
          ? Number(ev.intAwayScore)
          : null;

      const hasScores =
        homeParsed !== null &&
        awayParsed !== null &&
        Number.isFinite(homeParsed) &&
        Number.isFinite(awayParsed);

      const status = this.mapStatus(ev.strStatus, hasScores);
      const kickoffAt =
        ev.strTimestamp ||
        (ev.dateEvent
          ? `${ev.dateEvent}T${ev.strTime || '14:00:00'}Z`
          : new Date().toISOString());

      snapshots.push({
        id: `tsdb-${ev.idEvent}`,
        competition: competitionName,
        season: ev.strSeason?.trim() || fallbackSeason,
        round: Math.max(1, Number(ev.intRound) || 1),
        kickoffAt,
        stadium: ev.strVenue?.trim() || 'Markaziy stadion',
        homeTeam: resolveExternalTeam(ev.strHomeTeam),
        awayTeam: resolveExternalTeam(ev.strAwayTeam),
        homeScore: hasScores ? homeParsed : 0,
        awayScore: hasScores ? awayParsed : 0,
        status,
        minute: this.parseMinute(status, ev.strProgress || ev.strStatus),
        extra: 0,
        provider: this.id,
      });
    }

    return snapshots;
  }

  async fetchMatches(options?: LiveFetchOptions): Promise<ExternalMatchSnapshot[]> {
    const leagueId =
      options?.league?.trim() ||
      process.env.THESPORTSDB_LEAGUE_ID?.trim() ||
      '4794';
    const season =
      options?.season?.trim() ||
      process.env.THESPORTSDB_SEASON?.trim() ||
      '2026';
    const competitionName = leagueId === '4794' ? 'Superliga' : `League ${leagueId}`;
    const url = `https://www.thesportsdb.com/api/v1/json/${encodeURIComponent(
      this.getApiKey(),
    )}/eventsseason.php?id=${encodeURIComponent(leagueId)}&s=${encodeURIComponent(season)}`;

    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: options?.signal,
    });
    if (!res.ok) {
      throw new Error(`TheSportsDB HTTP ${res.status}`);
    }
    const payload = (await res.json()) as SportsDbResponse;
    return this.parsePayload(payload, competitionName, season);
  }
}
