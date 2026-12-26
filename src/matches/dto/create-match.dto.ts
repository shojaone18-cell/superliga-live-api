import {
  IsInt,
  IsISO8601,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateMatchDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  id: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  competition: string;

  @IsOptional()
  @IsString()
  @Matches(/^\d{4}(-\d{4})?$/, {
    message: 'season 2026 yoki 2025-2026 formatida bo‘lishi kerak',
  })
  season?: string;

  @IsInt()
  @Min(1)
  @Max(60)
  round: number;

  @IsISO8601()
  kickoffAt: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  stadium?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  homeTeamId: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  awayTeamId: string;
}
