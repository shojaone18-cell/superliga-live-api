import { Injectable, NotFoundException } from '@nestjs/common';
import { MatchesService } from '../matches/matches.service';
import { TeamInfo } from '../matches/matches.types';
import {
  FormResult,
  StandingsQueryOptions,
  StandingsRow,
  TableZone,
} from './standings.types';

@Injectable()
export class StandingsService {
  constructor(private readonly matches: MatchesService) {}

  private initRow(team: TeamInfo): StandingsRow {
    return {
      position: 0,
      teamId: team.id,
      team: team.name,
      shortName: team.shortName,
      city: team.city,
      primaryColor: team.primaryColor,
      secondaryColor: team.secondaryColor,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDifference: 0,
      points: 0,
      form: [],
      zone: null,
    };
  }

  private pushForm(row: StandingsRow, result: FormResult): void {
    row.form.push(result);
    if (row.form.length > 5) {
      row.form.shift();
    }
  }

  private resolveZone(
    competitionKey: string,
    position: number,
    totalTeams: number,
  ): TableZone {
    if (competitionKey === 'superliga' && totalTeams >= 6) {
      if (position === 1) return 'ACL_ELITE';
      if (position === 2) return 'ACL_TWO';
      if (position === totalTeams - 1) return 'RELEGATION_PLAYOFF';
      if (position === totalTeams) return 'RELEGATION';
    }
    if (competitionKey === 'pro liga' && totalTeams >= 4) {
      if (position === 1) return 'PROMOTION';
      if (position === 2) return 'PROMOTION_PLAYOFF';
    }
    return null;
  }

  forCompetition(
    competition: string,
    options?: StandingsQueryOptions,
  ): StandingsRow[] {
    const compKey = MatchesService.normalizeCompetitionKey(competition);
    const list = this.matches.getByCompetition(competition, options?.season);

    if (list.length === 0) {
      throw new NotFoundException(`Turnir topilmadi: ${competition}`);
    }

    const table = new Map<string, StandingsRow>();
    const ensureTeam = (team: TeamInfo): StandingsRow => {
      let row = table.get(team.id);
      if (!row) {
        row = this.initRow(team);
        table.set(team.id, row);
      }
      return row;
    };

    // Register every club in the competition even before any match finishes
    for (const match of list) {
      ensureTeam(match.homeTeam);
      ensureTeam(match.awayTeam);
    }

    const includeLive = Boolean(options?.includeLive);

    for (const match of list) {
      const counts =
        match.status === 'FINISHED' ||
        (includeLive &&
          (match.status === 'LIVE' || match.status === 'HALFTIME'));

      if (!counts) {
        continue;
      }

      const home = ensureTeam(match.homeTeam);
      const away = ensureTeam(match.awayTeam);

      home.played += 1;
      away.played += 1;

      home.goalsFor += match.homeScore;
      home.goalsAgainst += match.awayScore;
      home.goalDifference = home.goalsFor - home.goalsAgainst;

      away.goalsFor += match.awayScore;
      away.goalsAgainst += match.homeScore;
      away.goalDifference = away.goalsFor - away.goalsAgainst;

      if (match.homeScore > match.awayScore) {
        home.won += 1;
        home.points += 3;
        away.lost += 1;
        this.pushForm(home, 'W');
        this.pushForm(away, 'L');
      } else if (match.homeScore < match.awayScore) {
        away.won += 1;
        away.points += 3;
        home.lost += 1;
        this.pushForm(home, 'L');
        this.pushForm(away, 'W');
      } else {
        home.drawn += 1;
        home.points += 1;
        away.drawn += 1;
        away.points += 1;
        this.pushForm(home, 'D');
        this.pushForm(away, 'D');
      }
    }

    const sorted = Array.from(table.values()).sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.goalDifference !== a.goalDifference) {
        return b.goalDifference - a.goalDifference;
      }
      if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
      if (b.won !== a.won) return b.won - a.won;
      return a.team.localeCompare(b.team, 'uz');
    });

    const totalTeams = sorted.length;
    return sorted.map((row, index) => ({
      ...row,
      position: index + 1,
      zone: this.resolveZone(compKey, index + 1, totalTeams),
    }));
  }

  scorersForCompetition(
    competition: string,
    options?: { season?: string; includeLive?: boolean; limit?: number },
  ) {
    const list = this.matches.getByCompetition(competition, options?.season);
    if (list.length === 0) {
      throw new NotFoundException(`Turnir topilmadi: ${competition}`);
    }

    const includeLive = options?.includeLive ?? true;
    const scorers = new Map<
      string,
      {
        player: string;
        team: TeamInfo;
        goals: number;
        penalties: number;
        matchIds: Set<string>;
      }
    >();

    for (const match of list) {
      const counts =
        match.status === 'FINISHED' ||
        (includeLive &&
          (match.status === 'LIVE' || match.status === 'HALFTIME'));
      if (!counts) continue;

      for (const ev of match.events) {
        // Avtogollar to'purarlar ro'yxatiga kirmaydi
        if (ev.kind !== 'GOAL' && ev.kind !== 'PENALTY_GOAL') continue;
        const player = ev.player?.trim();
        if (!player) continue;

        const team =
          ev.team === 'home'
            ? match.homeTeam
            : ev.team === 'away'
              ? match.awayTeam
              : null;
        if (!team) continue;

        const key = `${team.id}::${player.toLowerCase()}`;
        let entry = scorers.get(key);
        if (!entry) {
          entry = {
            player,
            team,
            goals: 0,
            penalties: 0,
            matchIds: new Set<string>(),
          };
          scorers.set(key, entry);
        }
        entry.goals += 1;
        if (ev.kind === 'PENALTY_GOAL') {
          entry.penalties += 1;
        }
        entry.matchIds.add(match.id);
      }
    }

    const limit = Math.max(1, Math.min(50, options?.limit ?? 15));
    return Array.from(scorers.values())
      .sort((a, b) => {
        if (b.goals !== a.goals) return b.goals - a.goals;
        // Penaltisiz ko'proq gol urgan futbolchi ustun
        if (a.penalties !== b.penalties) return a.penalties - b.penalties;
        if (b.matchIds.size !== a.matchIds.size) {
          return b.matchIds.size - a.matchIds.size;
        }
        return a.player.localeCompare(b.player, 'uz');
      })
      .slice(0, limit)
      .map((entry, idx) => ({
        rank: idx + 1,
        player: entry.player,
        teamId: entry.team.id,
        team: entry.team.name,
        shortName: entry.team.shortName,
        primaryColor: entry.team.primaryColor,
        secondaryColor: entry.team.secondaryColor,
        goals: entry.goals,
        penalties: entry.penalties,
        matchesScored: entry.matchIds.size,
      }));
  }
}
