import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { MatchEventKind, TeamSide } from '../matches.types';

export const MATCH_EVENT_KINDS: MatchEventKind[] = [
  'KICKOFF',
  'GOAL',
  'OWN_GOAL',
  'PENALTY_GOAL',
  'HALFTIME',
  'FULLTIME',
  'POSTPONED',
  'CANCELLED',
];

export class IngestEventDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  eventId: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  source: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  matchId: string;

  @IsInt()
  @Min(0)
  @Max(130)
  minute: number;

  @IsInt()
  @Min(0)
  @Max(30)
  extra: number;

  @IsIn(MATCH_EVENT_KINDS)
  kind: MatchEventKind;

  @IsOptional()
  @IsIn(['home', 'away'])
  team?: TeamSide;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  teamId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  player?: string;
}
