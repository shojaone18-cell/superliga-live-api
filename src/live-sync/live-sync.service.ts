import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { MatchesService } from '../matches/matches.service';
import { RefreshProviderChoice } from './dto/refresh-live.dto';
import {
  LiveProviderId,
  LiveScoreProvider,
  LiveSyncResult,
  LiveSyncStatus,
} from './live-sync.types';
import { ApiFootballProvider } from './providers/api-football.provider';
import { EspnSoccerProvider } from './providers/espn-soccer.provider';
import { FootballDataProvider } from './providers/football-data.provider';
import { TheSportsDbProvider } from './providers/thesportsdb.provider';

const DEFAULT_SYNC_INTERVAL_MS = 60_000;
const REQUEST_TIMEOUT_MS = 8_000;

@Injectable()
export class LiveSyncService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(LiveSyncService.name);
  private readonly providers: Map<LiveProviderId, LiveScoreProvider>;
  private timer: NodeJS.Timeout | null = null;
  private inProgress = false;
  private lastSyncAt: string | null = null;
  private lastProvider: LiveProviderId | 'none' = 'none';
  private lastSyncedCount = 0;
  private lastError: string | null = null;

  constructor(
    private readonly matches: MatchesService,
    theSportsDb: TheSportsDbProvider,
    espn: EspnSoccerProvider,
    apiFootball: ApiFootballProvider,
    footballData: FootballDataProvider,
  ) {
    this.providers = new Map<LiveProviderId, LiveScoreProvider>([
      [apiFootball.id, apiFootball],
      [footballData.id, footballData],
      [theSportsDb.id, theSportsDb],
      [espn.id, espn],
    ]);
  }

  private isAutoSyncEnabled(): boolean {
    if (process.env.NODE_ENV === 'test') {
      return false;
    }
    return process.env.LIVE_SYNC_ENABLED === 'true';
  }

  private getIntervalMs(): number {
    const raw = Number(process.env.LIVE_SYNC_INTERVAL_MS);
    if (Number.isFinite(raw) && raw >= 15_000) {
      return Math.floor(raw);
    }
    return DEFAULT_SYNC_INTERVAL_MS;
  }

  onModuleInit(): void {
    if (!this.isAutoSyncEnabled()) {
      return;
    }
    const intervalMs = this.getIntervalMs();
    this.logger.log(
      `Avtomatik jonli hisob sinxronlash yoqildi (har ${Math.round(intervalMs / 1000)} soniyada)`,
    );
    void this.sync({ provider: 'auto' });
    this.timer = setInterval(() => {
      void this.sync({ provider: 'auto' });
    }, intervalMs);
    this.timer.unref?.();
  }

  onModuleDestroy(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  getStatus(): LiveSyncStatus {
    return {
      autoSyncEnabled: this.isAutoSyncEnabled(),
      intervalMs: this.getIntervalMs(),
      inProgress: this.inProgress,
      lastSyncAt: this.lastSyncAt,
      lastProvider: this.lastProvider,
      lastSyncedCount: this.lastSyncedCount,
      lastError: this.lastError,
      providers: Array.from(this.providers.values()).map((provider) => ({
        id: provider.id,
        label: provider.label,
        requiresApiKey: provider.requiresApiKey,
        configured: provider.isConfigured(),
        coverage: provider.coverage,
      })),
    };
  }

  private resolveOrder(choice: RefreshProviderChoice): LiveScoreProvider[] {
    if (choice !== 'auto') {
      const selected = this.providers.get(choice);
      return selected ? [selected] : [];
    }

    const configuredOrder: LiveProviderId[] = [
      'api-football',
      'football-data',
      'thesportsdb',
      'espn',
    ];
    return configuredOrder
      .map((id) => this.providers.get(id))
      .filter((p): p is LiveScoreProvider => Boolean(p && p.isConfigured()));
  }

  async sync(options?: {
    provider?: RefreshProviderChoice;
    league?: string;
    season?: string;
  }): Promise<LiveSyncResult> {
    const now = new Date().toISOString();
    if (this.inProgress) {
      return {
        ok: false,
        provider: this.lastProvider,
        fetchedCount: 0,
        upsertedCount: 0,
        syncedAt: now,
        error: 'Sinxronlash jarayoni allaqachon davom etmoqda',
      };
    }

    const choice = options?.provider || 'auto';
    const candidates = this.resolveOrder(choice);
    if (candidates.length === 0) {
      this.lastError = `Provayder topilmadi: ${choice}`;
      return {
        ok: false,
        provider: 'none',
        fetchedCount: 0,
        upsertedCount: 0,
        syncedAt: now,
        error: this.lastError,
      };
    }

    this.inProgress = true;
    const errors: string[] = [];

    try {
      for (const provider of candidates) {
        if (!provider.isConfigured()) {
          errors.push(`${provider.id}: API kalit sozlanmagan`);
          continue;
        }

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

        try {
          const snapshots = await provider.fetchMatches({
            league: options?.league,
            season: options?.season,
            signal: controller.signal,
          });
          clearTimeout(timeout);

          const upsertedCount = this.matches.upsertExternalMatches(snapshots);
          this.lastSyncAt = new Date().toISOString();
          this.lastProvider = provider.id;
          this.lastSyncedCount = upsertedCount;
          this.lastError = null;

          this.logger.log(
            `Jonli API sinxronlandi (${provider.id}): ${snapshots.length} ta o‘yin olindi, ${upsertedCount} ta yangilandi`,
          );

          return {
            ok: true,
            provider: provider.id,
            fetchedCount: snapshots.length,
            upsertedCount,
            syncedAt: this.lastSyncAt,
          };
        } catch (err) {
          clearTimeout(timeout);
          const msg =
            err instanceof Error
              ? err.name === 'AbortError'
                ? 'so‘rov vaqti tugadi (timeout)'
                : err.message
              : String(err);
          errors.push(`${provider.id}: ${msg}`);
          this.logger.warn(`Live API xatoligi (${provider.id}): ${msg}`);
        }
      }

      const combinedError = errors.join(' | ');
      this.lastError = combinedError;
      return {
        ok: false,
        provider: 'none',
        fetchedCount: 0,
        upsertedCount: 0,
        syncedAt: new Date().toISOString(),
        error: combinedError,
      };
    } finally {
      this.inProgress = false;
    }
  }
}
