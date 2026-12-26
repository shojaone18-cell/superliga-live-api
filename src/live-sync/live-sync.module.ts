import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { MatchesModule } from '../matches/matches.module';
import { LiveSyncController } from './live-sync.controller';
import { LiveSyncService } from './live-sync.service';
import { ApiFootballProvider } from './providers/api-football.provider';
import { EspnSoccerProvider } from './providers/espn-soccer.provider';
import { FootballDataProvider } from './providers/football-data.provider';
import { TheSportsDbProvider } from './providers/thesportsdb.provider';

@Module({
  imports: [AuthModule, MatchesModule],
  controllers: [LiveSyncController],
  providers: [
    TheSportsDbProvider,
    EspnSoccerProvider,
    ApiFootballProvider,
    FootballDataProvider,
    LiveSyncService,
  ],
  exports: [LiveSyncService],
})
export class LiveSyncModule {}
