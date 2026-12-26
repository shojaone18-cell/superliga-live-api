import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { LiveProviderId } from '../live-sync.types';

export const REFRESH_PROVIDER_CHOICES = [
  'auto',
  'thesportsdb',
  'espn',
  'api-football',
  'football-data',
] as const;

export type RefreshProviderChoice = 'auto' | LiveProviderId;

export class RefreshLiveDto {
  @IsOptional()
  @IsIn(REFRESH_PROVIDER_CHOICES)
  provider?: RefreshProviderChoice;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  league?: string;

  @IsOptional()
  @IsString()
  @MaxLength(16)
  season?: string;
}
