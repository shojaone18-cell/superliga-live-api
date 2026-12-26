import { Controller, Get, Header } from '@nestjs/common';
import { LiveSyncService } from '../live-sync/live-sync.service';
import { MatchesService } from '../matches/matches.service';

@Controller('health')
export class HealthController {
  private readonly startedAt = Date.now();

  constructor(
    private readonly matches: MatchesService,
    private readonly liveSync: LiveSyncService,
  ) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  check() {
    const stats = this.matches.getHealthStats();
    const sync = this.liveSync.getStatus();
    return {
      status: 'ok',
      service: 'superliga-api',
      uptimeSec: Math.floor((Date.now() - this.startedAt) / 1000),
      timestamp: new Date().toISOString(),
      ...stats,
      liveSync: {
        autoSyncEnabled: sync.autoSyncEnabled,
        lastProvider: sync.lastProvider,
        lastSyncAt: sync.lastSyncAt,
        configuredProviders: sync.providers.filter((p) => p.configured).length,
      },
    };
  }
}
