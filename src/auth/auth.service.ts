import { Injectable, Logger } from '@nestjs/common';
import { timingSafeEqual } from 'crypto';

const DEFAULT_DEV_API_KEY = 'dev-superliga-key';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly apiKey: string | null;

  constructor() {
    const configured = process.env.INGEST_API_KEY?.trim();
    const isProd = process.env.NODE_ENV === 'production';

    if (configured) {
      this.apiKey = configured;
    } else if (isProd) {
      this.apiKey = null;
      this.logger.error(
        'INGEST_API_KEY muhit o‘zgaruvchisi production rejimida sozlanmagan — barcha yozish endpointlari bloklanadi.',
      );
    } else {
      this.apiKey = DEFAULT_DEV_API_KEY;
    }
  }

  validateApiKey(candidate: string | undefined): boolean {
    if (!this.apiKey || !candidate) {
      return false;
    }
    const expectedBuf = Buffer.from(this.apiKey, 'utf8');
    const actualBuf = Buffer.from(candidate.trim(), 'utf8');
    if (expectedBuf.length !== actualBuf.length) {
      return false;
    }
    return timingSafeEqual(expectedBuf, actualBuf);
  }
}
