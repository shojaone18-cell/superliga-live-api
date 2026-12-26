import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Superliga API (E2E)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    process.env.SEED_MODE = 'minimal';
    delete process.env.STORAGE_FILE;

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health xizmat holatini qaytaradi', async () => {
    const res = await request(app.getHttpServer()).get('/health').expect(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.stats.matches).toBe(1);
  });

  it('GET /standings parametr xatolarini (bo‘sh, probel, parameter pollution) 400 bilan rad etadi', async () => {
    await request(app.getHttpServer()).get('/standings').expect(400);
    await request(app.getHttpServer())
      .get('/standings?competition=%20%20%20')
      .expect(400);
    await request(app.getHttpServer())
      .get('/standings?competition=Superliga&competition=Proliga')
      .expect(400);
  });

  it('POST /matches/events API kalitsiz 401 qaytaradi', async () => {
    await request(app.getHttpServer())
      .post('/matches/events')
      .send({
        eventId: 'unauth-1',
        source: 'e2e',
        matchId: 'm-1',
        minute: 10,
        extra: 0,
        kind: 'KICKOFF',
      })
      .expect(401);
  });

  it('to‘liq oqim: gol + FULLTIME yuborilganda /standings jadvali jonli yangilanadi', async () => {
    const apiKey = 'dev-superliga-key';

    await request(app.getHttpServer())
      .post('/matches/events')
      .set('x-api-key', apiKey)
      .send({
        eventId: 'e2e-goal-1',
        source: 'e2e',
        matchId: 'm-1',
        minute: 34,
        extra: 0,
        kind: 'GOAL',
        team: 'home',
        player: 'D. Cheran',
      })
      .expect(200);

    await request(app.getHttpServer())
      .post('/matches/events')
      .set('x-api-key', apiKey)
      .send({
        eventId: 'e2e-ft-1',
        source: 'e2e',
        matchId: 'm-1',
        minute: 90,
        extra: 2,
        kind: 'FULLTIME',
      })
      .expect(200);

    const standingsRes = await request(app.getHttpServer())
      .get('/standings?competition=Superliga')
      .expect(200);

    expect(standingsRes.body[0]).toMatchObject({
      teamId: 'paxtakor',
      played: 1,
      won: 1,
      points: 3,
      goalsFor: 1,
      goalsAgainst: 0,
    });
    expect(standingsRes.body[1]).toMatchObject({
      teamId: 'nasaf',
      played: 1,
      lost: 1,
      points: 0,
    });
  });
});

describe('Superliga API Full Seed + Active Throttler (E2E)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.NODE_ENV = 'development';
    process.env.SEED_MODE = 'full';
    delete process.env.STORAGE_FILE;

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    process.env.NODE_ENV = 'test';
    await app.close();
  });

  it('includeLive=true, Pro Liga, to‘purarlar, live-sync status, event ingest idempotency va reset hammasi ishlaydi', async () => {
    const apiKey = 'dev-superliga-key';

    const liveStandings = await request(app.getHttpServer())
      .get('/standings?competition=Superliga&includeLive=true')
      .expect(200);
    expect(liveStandings.body.length).toBe(16);
    const paxtakor = liveStandings.body.find(
      (r: { teamId: string }) => r.teamId === 'paxtakor',
    );
    expect(paxtakor.played).toBe(4);

    const scorers = await request(app.getHttpServer())
      .get('/standings/scorers?competition=Superliga&limit=5')
      .expect(200);
    expect(scorers.body.length).toBe(5);
    expect(scorers.body[0].goals).toBeGreaterThanOrEqual(3);

    const syncStatus = await request(app.getHttpServer())
      .get('/live-sync/status')
      .expect(200);
    expect(syncStatus.body.providers.length).toBe(4);

    await request(app.getHttpServer())
      .post('/live-sync/refresh')
      .send({ provider: 'auto' })
      .expect(401);

    const proLiga = await request(app.getHttpServer())
      .get('/standings?competition=Pro%20Liga')
      .expect(200);
    expect(proLiga.body.length).toBe(4);

    const payload = {
      eventId: 'full-e2e-goal-1',
      source: 'e2e',
      matchId: 'm-1',
      minute: 75,
      extra: 0,
      kind: 'GOAL',
      team: 'home',
      player: 'D. Cheran',
    };

    const first = await request(app.getHttpServer())
      .post('/matches/events')
      .set('x-api-key', apiKey)
      .send(payload)
      .expect(200);
    expect(first.body.accepted).toBe(true);
    expect(first.body.match.homeScore).toBe(2);

    const dup = await request(app.getHttpServer())
      .post('/matches/events')
      .set('x-api-key', apiKey)
      .send(payload)
      .expect(200);
    expect(dup.body.duplicate).toBe(true);
    expect(dup.body.match.homeScore).toBe(2);

    await request(app.getHttpServer())
      .post('/matches/reset')
      .set('x-api-key', apiKey)
      .expect(200);
  });
});

