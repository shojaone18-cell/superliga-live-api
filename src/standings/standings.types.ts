export type FormResult = 'W' | 'D' | 'L';

export type TableZone =
  | 'ACL_ELITE'
  | 'ACL_TWO'
  | 'PROMOTION'
  | 'PROMOTION_PLAYOFF'
  | 'RELEGATION_PLAYOFF'
  | 'RELEGATION'
  | null;

export interface StandingsRow {
  position: number;
  teamId: string;
  team: string;
  shortName: string;
  city: string;
  primaryColor: string;
  secondaryColor: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  form: FormResult[];
  zone: TableZone;
}

export interface StandingsQueryOptions {
  season?: string;
  includeLive?: boolean;
}

export interface TopScorerRow {
  rank: number;
  player: string;
  teamId: string;
  team: string;
  shortName: string;
  primaryColor: string;
  secondaryColor: string;
  goals: number;
  penalties: number;
  matchesScored: number;
}
