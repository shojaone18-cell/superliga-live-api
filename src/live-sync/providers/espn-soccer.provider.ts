import { Injectable } from '@nestjs/common';
import { MatchEventInput, MatchStatus } from '../../matches/matches.types';
import {
  ExternalMatchSnapshot,
  LiveFetchOptions,
  LiveScoreProvider,
} from '../live-sync.types';
import { resolveExternalTeam } from './team-mapper';

interface EspnCompetitor {
  homeAway?: 'home' | 'away';
  score?: string;
  team?: {
    displayName?: string;
    shortDisplayName?: string;
    abbreviation?: string;
    location?: string;
    color?: string;
    alternateColor?: string;
  };
}

interface EspnDetail {
  scoringPlay?: boolean;
  penaltyKick?: boolean;
  ownGoal?: boolean;
  clock?: { displayValue?: string };
  team?: { id?: string };
  athletesInvolved?: Array<{ displayName?: string; shortName?: string }>;
}

interface EspnEvent {
  id?: string;
  date?: string;
  season?: { year?: number; slug?: string };
  competitions?: Array<{
    id?: string;
    venue?: { fullName?: string };
    competitors?: Array<EspnCompetitor & { id?: string }>;
    details?: EspnDetail[];
    status?: {
      displayClock?: string;
      type?: { state?: string; name?: string; completed?: boolean };
    };
  }>;
}

interface EspnScoreboardResponse {
  leagues?: Array<{ name?: string; slug?: string }>;
  events?: EspnEvent[];
}

const ESPN_LEAGUE_LABELS: Record<string, string> = {
  'eng.1': 'Premier League',
  'esp.1': 'La Liga',
  'uefa.champions': 'UEFA Chempionlar Ligasi',
  'ita.1': 'Serie A',
  'ger.1': 'Bundesliga',
  'afc.champions': 'OFK Chempionlar Ligasi',
};

@Injectable()
export class EspnSoccerProvider implements LiveScoreProvider {
  readonly id = 'espn' as const;
  readonly label = 'ESPN Public Soccer API (Kalitsiz jonli)';
  readonly requiresApiKey = false;
  readonly coverage = 'Premier League, La Liga, UCL, OFK Chempionlar Ligasi (kalitsiz)';

  isConfigured(): boolean {
    return true;
  }

  private mapStatus(state?: string, name?: string, completed?: boolean): MatchStatus {
    const upperName = (name || '').toUpperCase();
    if (completed || state === 'post' || upperName.includes('FULL_TIME')) {
      return 'FINISHED';
    }
    if (upperName.includes('HALFTIME')) {
      return 'HALFTIME';
    }
    if (upperName.includes('POSTPONED')) {
      return 'POSTPONED';
    }
    if (upperName.includes('CANCELED') || upperName.includes('CANCELLED')) {
      return 'CANCELLED';
    }
    if (state === 'in') {
      return 'LIVE';
    }
    return 'SCHEDULED';
  }

  private parseClock(clock?: string): { minute: number; extra: number } {
    if (!clock) return { minute: 0, extra: 0 };
    const plusMatch = clock.match(/(\d+)\s*\+\s*(\d+)/);
    if (plusMatch) {
      return {
        minute: Math.min(130, Number(plusMatch[1])),
        extra: Math.min(30, Number(plusMatch[2])),
      };
    }
    const single = clock.match(/(\d+)/);
    return {
      minute: single ? Math.min(130, Number(single[1])) : 0,
      extra: 0,
    };
  }

  parseScoreboard(
    payload: EspnScoreboardResponse,
    leagueSlug: string,
  ): ExternalMatchSnapshot[] {
    if (!Array.isArray(payload?.events)) {
      return [];
    }

    const competition =
      ESPN_LEAGUE_LABELS[leagueSlug] ||
      payload.leagues?.[0]?.name ||
      leagueSlug;

    const snapshots: ExternalMatchSnapshot[] = [];

    for (const ev of payload.events) {
      const comp = ev.competitions?.[0];
      if (!ev.id || !comp?.competitors?.length) continue;

      const homeComp = comp.competitors.find((c) => c.homeAway === 'home');
      const awayComp = comp.competitors.find((c) => c.homeAway === 'away');
      if (!homeComp?.team?.displayName || !awayComp?.team?.displayName) continue;

      const status = this.mapStatus(
        comp.status?.type?.state,
        comp.status?.type?.name,
        comp.status?.type?.completed,
      );
      const clock = this.parseClock(comp.status?.displayClock);
      const matchId = `espn-${leagueSlug}-${ev.id}`;

      const events: MatchEventInput[] = [];
      if (Array.isArray(comp.details)) {
        comp.details.forEach((detail, idx) => {
          if (!detail.scoringPlay) return;
          const dClock = this.parseClock(detail.clock?.displayValue);
          const side =
            detail.team?.id && detail.team.id === homeComp.id
              ? 'home'
              : detail.team?.id && detail.team.id === awayComp.id
                ? 'away'
                : undefined;
          if (!side) return;

          events.push({
            eventId: `${matchId}-g-${idx + 1}`,
            source: 'espn',
            matchId,
            minute: dClock.minute || 1,
            extra: dClock.extra,
            kind: detail.ownGoal
              ? 'OWN_GOAL'
              : detail.penaltyKick
                ? 'PENALTY_GOAL'
                : 'GOAL',
            team: side,
            player:
              detail.athletesInvolved?.[0]?.shortName ||
              detail.athletesInvolved?.[0]?.displayName,
          });
        });
      }

      snapshots.push({
        id: matchId,
        competition,
        season: String(ev.season?.year || '2026'),
        round: 1,
        kickoffAt: ev.date || new Date().toISOString(),
        stadium: comp.venue?.fullName || 'Stadion',
        homeTeam: resolveExternalTeam(homeComp.team.displayName, {
          shortName: homeComp.team.abbreviation,
          city: homeComp.team.location,
          color: homeComp.team.color,
          altColor: homeComp.team.alternateColor,
        }),
        awayTeam: resolveExternalTeam(awayComp.team.displayName, {
          shortName: awayComp.team.abbreviation,
          city: awayComp.team.location,
          color: awayComp.team.color,
          altColor: awayComp.team.alternateColor,
        }),
        homeScore: Number(homeComp.score) || 0,
        awayScore: Number(awayComp.score) || 0,
        status,
        minute: status === 'FINISHED' ? 90 : status === 'HALFTIME' ? 45 : clock.minute,
        extra: clock.extra,
        events,
        provider: this.id,
      });
    }

    return snapshots;
  }

  async fetchMatches(options?: LiveFetchOptions): Promise<ExternalMatchSnapshot[]> {
    const rawLeagues =
      options?.league?.trim() ||
      process.env.ESPN_SOCCER_LEAGUES?.trim() ||
      'eng.1,uefa.champions';
    const slugs = rawLeagues
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const all: ExternalMatchSnapshot[] = [];
    for (const slug of slugs) {
      const url = `https://site.api.espn.com/apis/site/v2/sports/soccer/${encodeURIComponent(
        slug,
      )}/scoreboard`;
      const res = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal: options?.signal,
      });
      if (!res.ok) {
        throw new Error(`ESPN (${slug}) HTTP ${res.status}`);
      }
      const payload = (await res.json()) as EspnScoreboardResponse;
      all.push(...this.parseScoreboard(payload, slug));
    }

    return all;
  }
}
