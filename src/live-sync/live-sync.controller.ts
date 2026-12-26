import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiKeyGuard } from '../auth/api-key.guard';
import { RefreshLiveDto } from './dto/refresh-live.dto';
import { LiveSyncService } from './live-sync.service';

@Controller('live-sync')
export class LiveSyncController {
  constructor(private readonly liveSync: LiveSyncService) {}

  @Get('status')
  @Header('Cache-Control', 'no-store')
  status() {
    return this.liveSync.getStatus();
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @UseGuards(ApiKeyGuard)
  refresh(@Body() dto: RefreshLiveDto) {
    return this.liveSync.sync({
      provider: dto.provider || 'auto',
      league: dto.league,
      season: dto.season,
    });
  }
}
