import { MatchEventInput, MatchStatus, TeamInfo } from '../matches/matches.types';

export type LiveProviderId =
  | 'thesportsdb'
  | 'espn'
  | 'api-football'
  | 'football-data';

export interface ExternalMatchSnapshot {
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
  events?: MatchEventInput[];
  provider: LiveProviderId;
}

export interface LiveFetchOptions {
  league?: string;
  season?: string;
  signal?: AbortSignal;
}

export interface LiveScoreProvider {
  readonly id: LiveProviderId;
  readonly label: string;
  readonly requiresApiKey: boolean;
  readonly coverage: string;
  isConfigured(): boolean;
  fetchMatches(options?: LiveFetchOptions): Promise<ExternalMatchSnapshot[]>;
}

export interface ProviderStatusInfo {
  id: LiveProviderId;
  label: string;
  requiresApiKey: boolean;
  configured: boolean;
  coverage: string;
}

export interface LiveSyncResult {
  ok: boolean;
  provider: LiveProviderId | 'none';
  fetchedCount: number;
  upsertedCount: number;
  syncedAt: string;
  error?: string;
}

export interface LiveSyncStatus {
  autoSyncEnabled: boolean;
  intervalMs: number;
  inProgress: boolean;
  lastSyncAt: string | null;
  lastProvider: LiveProviderId | 'none';
  lastSyncedCount: number;
  lastError: string | null;
  providers: ProviderStatusInfo[];
}
