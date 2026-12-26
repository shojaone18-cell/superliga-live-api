import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { MatchesService } from './matches.service';

describe('MatchesService', () => {
  it('noma’lum matchId uchun NotFoundException qaytaradi', () => {
    const svc = new MatchesService();
    expect(() =>
      svc.ingest({
        eventId: 'e-404',
        source: 'test',
        matchId: 'unknown',
        minute: 10,
        extra: 0,
        kind: 'KICKOFF',
      }),
    ).toThrow(NotFoundException);
  });

  it('yakunlangan o‘yinga gol qo‘shishga urinishda ConflictException qaytaradi', () => {
    const svc = new MatchesService();
    svc.ingest({
      eventId: 'ft-1',
      source: 'test',
      matchId: 'm-1',
      minute: 90,
      extra: 0,
      kind: 'FULLTIME',
    });

    expect(() =>
      svc.ingest({
        eventId: 'late-goal',
        source: 'test',
        matchId: 'm-1',
        minute: 95,
        extra: 0,
        kind: 'GOAL',
        team: 'home',
      }),
    ).toThrow(ConflictException);
  });

  it('gol voqeasida team/teamId ko‘rsatilmasa BadRequestException qaytaradi', () => {
    const svc = new MatchesService();
    expect(() =>
      svc.ingest({
        eventId: 'bad-goal',
        source: 'test',
        matchId: 'm-1',
        minute: 15,
        extra: 0,
        kind: 'GOAL',
      }),
    ).toThrow(BadRequestException);
  });

  it('holatni diskka saqlaydi va qayta yuklanganda tiklaydi', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'superliga-test-'));
    const storageFile = path.join(tmpDir, 'store.json');

    try {
      const svc1 = new MatchesService({ seedMode: 'minimal', storageFile });
      svc1.ingest({
        eventId: 'p-1',
        source: 'test',
        matchId: 'm-1',
        minute: 40,
        extra: 0,
        kind: 'GOAL',
        teamId: 'nasaf',
        player: 'H. Norchayev',
      });
      svc1.ingest({
        eventId: 'p-2',
        source: 'test',
        matchId: 'm-1',
        minute: 90,
        extra: 2,
        kind: 'FULLTIME',
      });

      // Server restart simulyatsiyasi
      const svc2 = new MatchesService({ seedMode: 'minimal', storageFile });
      const reloaded = svc2.findById('m-1');
      expect(reloaded.status).toBe('FINISHED');
      expect(reloaded.awayScore).toBe(1);
      expect(reloaded.events.length).toBe(2);

      // Restartdan keyin ham eventId idempotency saqlanadi
      const dup = svc2.ingest({
        eventId: 'p-1',
        source: 'test',
        matchId: 'm-1',
        minute: 40,
        extra: 0,
        kind: 'GOAL',
        teamId: 'nasaf',
      });
      expect(dup.duplicate).toBe(true);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
