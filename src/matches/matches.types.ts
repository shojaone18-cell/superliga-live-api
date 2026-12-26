export type MatchStatus =
  | 'SCHEDULED'
  | 'LIVE'
  | 'HALFTIME'
  | 'FINISHED'
  | 'POSTPONED'
  | 'CANCELLED';

export type MatchEventKind =
  | 'KICKOFF'
  | 'GOAL'
  | 'OWN_GOAL'
  | 'PENALTY_GOAL'
  | 'HALFTIME'
  | 'FULLTIME'
  | 'POSTPONED'
  | 'CANCELLED';

export type TeamSide = 'home' | 'away';

export interface TeamInfo {
  id: string;
  name: string;
  shortName: string;
  city: string;
  primaryColor: string;
  secondaryColor: string;
}

export interface MatchEventInput {
  eventId: string;
  source: string;
  matchId: string;
  minute: number;
  extra: number;
  kind: MatchEventKind;
  team?: TeamSide;
  teamId?: string;
  player?: string;
}

export interface MatchEvent extends MatchEventInput {
  recordedAt: string;
}

export interface MatchRecord {
  id: string;
  competition: string;
  season: string;
  round: number;
  kickoffAt: string;
  stadium: string;
  homeTeam: TeamInfo;
  awayTeam: TeamInfo;
  homeScore: number;
  awayScore: number;
  status: MatchStatus;
  minute: number;
  extra: number;
  events: MatchEvent[];
  sourceProvider?: string;
}

export interface MatchStreamUpdate {
  type: 'event' | 'match_created' | 'external_sync' | 'reset';
  competition?: string;
  matchId?: string;
  provider?: string;
  count?: number;
  timestamp: string;
}

export interface IngestResult {
  accepted: boolean;
  duplicate: boolean;
  match: MatchRecord;
}

export interface CompetitionSummary {
  name: string;
  season: string;
  teamsCount: number;
  totalMatches: number;
  finishedMatches: number;
  liveMatches: number;
  scheduledMatches: number;
}

export interface MatchesServiceOptions {
  seedMode?: 'minimal' | 'full';
  storageFile?: string;
}

export const MATCHES_OPTIONS = Symbol('MATCHES_OPTIONS');
