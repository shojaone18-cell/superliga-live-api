import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { AuthService } from './auth.service';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    const rawHeaderKey = req.headers['x-api-key'];
    const headerKey = Array.isArray(rawHeaderKey) ? rawHeaderKey[0] : rawHeaderKey;

    let token = typeof headerKey === 'string' ? headerKey : undefined;
    if (!token && typeof req.headers.authorization === 'string') {
      const match = req.headers.authorization.match(/^Bearer\s+(.+)$/i);
      if (match) {
        token = match[1];
      }
    }

    if (!this.auth.validateApiKey(token)) {
      throw new UnauthorizedException('Yaroqli API kalit (x-api-key) talab qilinadi');
    }
    return true;
  }
}
