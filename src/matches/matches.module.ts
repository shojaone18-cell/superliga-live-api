import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { MatchesController } from './matches.controller';
import { MatchesService } from './matches.service';
import { MATCHES_OPTIONS, MatchesServiceOptions } from './matches.types';

@Module({
  imports: [AuthModule],
  controllers: [MatchesController],
  providers: [
    {
      provide: MATCHES_OPTIONS,
      useFactory: (): MatchesServiceOptions => ({
        seedMode: process.env.SEED_MODE === 'full' ? 'full' : 'minimal',
        storageFile: process.env.STORAGE_FILE,
      }),
    },
    MatchesService,
  ],
  exports: [MatchesService],
})
export class MatchesModule {}
