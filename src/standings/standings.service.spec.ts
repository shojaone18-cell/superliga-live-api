import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { MatchesService } from '../matches/matches.service';
import { StandingsModule } from './standings.module';
import { StandingsService } from './standings.service';

describe('StandingsService', () => {
  // --- Asl test holatlari (100% moslik) ---
  it('Superliga uchun jadval qaytaradi', () => {
    const svc = new StandingsService(new MatchesService());
    const rows = svc.forCompetition('Superliga');
    expect(rows.length).toBe(2);
    expect(rows.every((r) => r.played === 0)).toBe(true);
  });

  it('noma’lum turnir uchun NotFound qaytaradi', () => {
    const svc = new StandingsService(new MatchesService());
    expect(() => svc.forCompetition('Yo‘q liga')).toThrow(NotFoundException);
  });

  it('yakunlangan o‘yin jadvalga kiradi', () => {
    const matches = new MatchesService();
    matches.ingest({
      eventId: 'f-1',
      source: 'test',
      matchId: 'm-1',
      minute: 90,
      extra: 0,
      kind: 'FULLTIME',
    });
    const rows = new StandingsService(matches).forCompetition('Superliga');
    expect(rows.length).toBe(2);
    expect(rows.every((r) => r.played === 1)).toBe(true);
  });

  // --- Kengaytirilgan biznes mantiq testlari ---
  it('g‘alaba (3), durang (1), mag‘lubiyat (0), gollar farqi va formani to‘g‘ri hisoblaydi', () => {
    const matches = new MatchesService();
    matches.ingest({
      eventId: 'ko-1',
      source: 'test',
      matchId: 'm-1',
      minute: 1,
      extra: 0,
      kind: 'KICKOFF',
    });
    matches.ingest({
      eventId: 'g-1',
      source: 'test',
      matchId: 'm-1',
      minute: 22,
      extra: 0,
      kind: 'GOAL',
      team: 'home',
      player: 'D. Cheran',
    });
    matches.ingest({
      eventId: 'g-2',
      source: 'test',
      matchId: 'm-1',
      minute: 55,
      extra: 0,
      kind: 'PENALTY_GOAL',
      team: 'home',
    });
    matches.ingest({
      eventId: 'og-1',
      source: 'test',
      matchId: 'm-1',
      minute: 71,
      extra: 0,
      kind: 'OWN_GOAL',
      team: 'home', // Mezbon avtogol — mehmon foydasiga 1 gol
    });
    matches.ingest({
      eventId: 'ft-1',
      source: 'test',
      matchId: 'm-1',
      minute: 90,
      extra: 3,
      kind: 'FULLTIME',
    });

    const rows = new StandingsService(matches).forCompetition('Superliga');
    expect(rows[0]).toMatchObject({
      position: 1,
      teamId: 'paxtakor',
      played: 1,
      won: 1,
      drawn: 0,
      lost: 0,
      goalsFor: 2,
      goalsAgainst: 1,
      goalDifference: 1,
      points: 3,
      form: ['W'],
    });
    expect(rows[1]).toMatchObject({
      position: 2,
      teamId: 'nasaf',
      played: 1,
      won: 0,
      drawn: 0,
      lost: 1,
      goalsFor: 1,
      goalsAgainst: 2,
      goalDifference: -1,
      points: 0,
      form: ['L'],
    });
  });

  it('takroriy FULLTIME voqeasi (bir xil yoki boshqa eventId bilan) o‘yinni 2 marta sanamaydi', () => {
    const matches = new MatchesService();
    const first = matches.ingest({
      eventId: 'ft-1',
      source: 'feed-a',
      matchId: 'm-1',
      minute: 90,
      extra: 0,
      kind: 'FULLTIME',
    });
    const dupSameId = matches.ingest({
      eventId: 'ft-1',
      source: 'feed-a',
      matchId: 'm-1',
      minute: 90,
      extra: 0,
      kind: 'FULLTIME',
    });
    const dupOtherFeed = matches.ingest({
      eventId: 'ft-2',
      source: 'feed-b',
      matchId: 'm-1',
      minute: 90,
      extra: 1,
      kind: 'FULLTIME',
    });

    expect(first.accepted).toBe(true);
    expect(dupSameId.duplicate).toBe(true);
    expect(dupOtherFeed.duplicate).toBe(true);

    const rows = new StandingsService(matches).forCompetition('Superliga');
    expect(rows.every((r) => r.played === 1 && r.points === 1)).toBe(true);
  });

  it('tugamagan (LIVE/HALFTIME) o‘yin odatda kirmaydi, lekin includeLive=true da kiradi', () => {
    const matches = new MatchesService();
    matches.ingest({
      eventId: 'ko-live',
      source: 'test',
      matchId: 'm-1',
      minute: 1,
      extra: 0,
      kind: 'KICKOFF',
    });
    matches.ingest({
      eventId: 'g-live',
      source: 'test',
      matchId: 'm-1',
      minute: 30,
      extra: 0,
      kind: 'GOAL',
      team: 'away',
    });

    const svc = new StandingsService(matches);
    const official = svc.forCompetition('Superliga');
    expect(official.every((r) => r.played === 0)).toBe(true);

    const live = svc.forCompetition('Superliga', { includeLive: true });
    expect(live[0].teamId).toBe('nasaf');
    expect(live[0].points).toBe(3);
    expect(live[0].played).toBe(1);
  });

  it('ochkolar teng bo‘lganda to‘plar farqi va urilgan gollar bo‘yicha to‘g‘ri saralaydi', () => {
    const matches = new MatchesService();
    matches.createMatch({
      id: 'm-2',
      competition: 'Superliga',
      round: 1,
      kickoffAt: '2026-03-01T16:00:00.000Z',
      homeTeamId: 'navbahor',
      awayTeamId: 'neftchi',
    });

    // Paxtakor 1-0 Nasaf (3 ochko, GD +1)
    matches.ingest({ eventId: 'e1', source: 't', matchId: 'm-1', minute: 10, extra: 0, kind: 'GOAL', team: 'home' });
    matches.ingest({ eventId: 'e2', source: 't', matchId: 'm-1', minute: 90, extra: 0, kind: 'FULLTIME' });

    // Navbahor 3-0 Neftchi (3 ochko, GD +3 -> 1-o‘ringa chiqishi kerak)
    matches.ingest({ eventId: 'e3', source: 't', matchId: 'm-2', minute: 10, extra: 0, kind: 'GOAL', team: 'home' });
    matches.ingest({ eventId: 'e4', source: 't', matchId: 'm-2', minute: 20, extra: 0, kind: 'GOAL', team: 'home' });
    matches.ingest({ eventId: 'e5', source: 't', matchId: 'm-2', minute: 30, extra: 0, kind: 'GOAL', team: 'home' });
    matches.ingest({ eventId: 'e6', source: 't', matchId: 'm-2', minute: 90, extra: 0, kind: 'FULLTIME' });

    const rows = new StandingsService(matches).forCompetition('Superliga');
    expect(rows.map((r) => r.teamId)).toEqual([
      'navbahor',
      'paxtakor',
      'nasaf',
      'neftchi',
    ]);
  });

  it('turnir nomini katta-kichik harf, probel va apostroflardan qat’i nazar topadi va turnirlarni ajratadi', () => {
    const matches = new MatchesService({ seedMode: 'full' });
    const svc = new StandingsService(matches);

    const cup1 = svc.forCompetition('O‘zbekiston Kubogi');
    const cup2 = svc.forCompetition("  o'zbekiston   kubogi  ");
    expect(cup1).toEqual(cup2);
    expect(cup1.length).toBe(4);

    const superliga = svc.forCompetition('superliga');
    expect(superliga.length).toBe(16);
    expect(superliga[0].zone).toBe('ACL_ELITE');
    expect(superliga[superliga.length - 1].zone).toBe('RELEGATION');
  });

  it('to‘purarlar ro‘yxatini hisoblaydi va avtogollarni (OWN_GOAL) kiritmaydi', () => {
    const matches = new MatchesService();
    matches.ingest({
      eventId: 'sc-1',
      source: 'test',
      matchId: 'm-1',
      minute: 10,
      extra: 0,
      kind: 'GOAL',
      team: 'home',
      player: 'D. Cheran',
    });
    matches.ingest({
      eventId: 'sc-2',
      source: 'test',
      matchId: 'm-1',
      minute: 40,
      extra: 0,
      kind: 'PENALTY_GOAL',
      team: 'home',
      player: 'D. Cheran',
    });
    matches.ingest({
      eventId: 'sc-3',
      source: 'test',
      matchId: 'm-1',
      minute: 70,
      extra: 0,
      kind: 'OWN_GOAL',
      team: 'home',
      player: 'Himoyachi',
    });
    matches.ingest({
      eventId: 'sc-ft',
      source: 'test',
      matchId: 'm-1',
      minute: 90,
      extra: 0,
      kind: 'FULLTIME',
    });

    const scorers = new StandingsService(matches).scorersForCompetition('Superliga');
    expect(scorers).toHaveLength(1);
    expect(scorers[0]).toMatchObject({
      rank: 1,
      player: 'D. Cheran',
      teamId: 'paxtakor',
      goals: 2,
      penalties: 1,
      matchesScored: 1,
    });
  });

  it('NestJS DI konteyneri orqali StandingsModule to‘g‘ri yig‘iladi', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [StandingsModule],
    }).compile();

    const svc = moduleRef.get(StandingsService);
    const rows = svc.forCompetition('Superliga');
    expect(rows.length).toBeGreaterThanOrEqual(2);
    await moduleRef.close();
  });
});
