import { MatchesService } from '../matches/matches.service';
import { StandingsService } from '../standings/standings.service';
import { LiveSyncService } from './live-sync.service';
import { ApiFootballProvider } from './providers/api-football.provider';
import { EspnSoccerProvider } from './providers/espn-soccer.provider';
import { FootballDataProvider } from './providers/football-data.provider';
import { TheSportsDbProvider } from './providers/thesportsdb.provider';

describe('LiveSyncService & External Live Score Providers', () => {
  it('TheSportsDB Superliga (#4794) javobini to‘g‘ri parse qiladi va o‘zbek klublariga bog‘laydi', () => {
    const provider = new TheSportsDbProvider();
    const snapshots = provider.parsePayload({
      events: [
        {
          idEvent: '9901',
          strSeason: '2026',
          intRound: '5',
          dateEvent: '2026-04-05',
          strTime: '14:00:00',
          strVenue: 'Istiqlol Stadium',
          strHomeTeam: 'Neftchi Fergana',
          strAwayTeam: 'Pakhtakor Tashkent',
          intHomeScore: '2',
          intAwayScore: '1',
          strStatus: 'FT',
        },
        {
          idEvent: '9902',
          strSeason: '2026',
          intRound: '5',
          dateEvent: '2026-04-05',
          strTime: '16:00:00',
          strHomeTeam: 'Nasaf Qarshi',
          strAwayTeam: 'Navbahor Namangan',
          intHomeScore: '1',
          intAwayScore: '0',
          strStatus: '64',
        },
      ],
    });

    expect(snapshots).toHaveLength(2);
    expect(snapshots[0]).toMatchObject({
      id: 'tsdb-9901',
      competition: 'Superliga',
      status: 'FINISHED',
      homeScore: 2,
      awayScore: 1,
    });
    expect(snapshots[0].homeTeam.id).toBe('neftchi');
    expect(snapshots[0].awayTeam.id).toBe('paxtakor');
    expect(snapshots[1].status).toBe('LIVE');
    expect(snapshots[1].minute).toBe(64);
  });

  it('ESPN Public Soccer Scoreboard javobidan jonli hisob va gol voqealarini ajratib oladi', () => {
    const provider = new EspnSoccerProvider();
    const snapshots = provider.parseScoreboard(
      {
        events: [
          {
            id: '701122',
            date: '2026-04-10T18:45:00Z',
            season: { year: 2026 },
            competitions: [
              {
                venue: { fullName: 'Anfield' },
                status: {
                  displayClock: "72'",
                  type: { state: 'in', name: 'STATUS_SECOND_HALF', completed: false },
                },
                competitors: [
                  {
                    id: '10',
                    homeAway: 'home',
                    score: '2',
                    team: {
                      displayName: 'Liverpool',
                      abbreviation: 'LIV',
                      color: 'C8102E',
                    },
                  },
                  {
                    id: '20',
                    homeAway: 'away',
                    score: '1',
                    team: {
                      displayName: 'Arsenal',
                      abbreviation: 'ARS',
                      color: 'EF0107',
                    },
                  },
                ],
                details: [
                  {
                    scoringPlay: true,
                    clock: { displayValue: "14'" },
                    team: { id: '10' },
                    athletesInvolved: [{ shortName: 'M. Salah' }],
                  },
                  {
                    scoringPlay: true,
                    penaltyKick: true,
                    clock: { displayValue: "45'+2'" },
                    team: { id: '20' },
                    athletesInvolved: [{ shortName: 'B. Saka' }],
                  },
                ],
              },
            ],
          },
        ],
      },
      'eng.1',
    );

    expect(snapshots).toHaveLength(1);
    expect(snapshots[0]).toMatchObject({
      competition: 'Premier League',
      status: 'LIVE',
      homeScore: 2,
      awayScore: 1,
      minute: 72,
    });
    expect(snapshots[0].events).toHaveLength(2);
    expect(snapshots[0].events?.[0]).toMatchObject({
      kind: 'GOAL',
      team: 'home',
      player: 'M. Salah',
    });
    expect(snapshots[0].events?.[1]).toMatchObject({
      kind: 'PENALTY_GOAL',
      team: 'away',
      player: 'B. Saka',
    });
  });

  it('API-Football v3 va Football-Data.org v4 javoblarini to‘g‘ri parse qiladi', () => {
    const apiFootball = new ApiFootballProvider();
    const afRows = apiFootball.parseResponse({
      response: [
        {
          fixture: {
            id: 55101,
            date: '2026-04-06T14:00:00Z',
            venue: { name: 'Paxtakor' },
            status: { short: 'FT', elapsed: 90, extra: 4 },
          },
          league: { id: 369, name: 'Super League', season: 2026, round: 'Regular Season - 6' },
          teams: {
            home: { id: 1, name: 'Pakhtakor' },
            away: { id: 2, name: 'FC Nasaf' },
          },
          goals: { home: 3, away: 1 },
          events: [
            {
              time: { elapsed: 22, extra: null },
              team: { id: 1 },
              player: { name: 'D. Cheran' },
              type: 'Goal',
              detail: 'Normal Goal',
            },
          ],
        },
      ],
    });
    expect(afRows[0]).toMatchObject({
      id: 'af-55101',
      competition: 'Superliga',
      round: 6,
      status: 'FINISHED',
      homeScore: 3,
      awayScore: 1,
    });
    expect(afRows[0].events?.[0].player).toBe('D. Cheran');

    const footballData = new FootballDataProvider();
    const fdRows = footballData.parseResponse({
      matches: [
        {
          id: 8821,
          utcDate: '2026-04-06T19:00:00Z',
          status: 'PAUSED',
          matchday: 31,
          competition: { name: 'UEFA Champions League' },
          season: { startDate: '2025-09-01' },
          homeTeam: { shortName: 'Real Madrid', tla: 'RMA' },
          awayTeam: { shortName: 'Bayern', tla: 'FCB' },
          score: { fullTime: { home: 1, away: 1 } },
        },
      ],
    });
    expect(fdRows[0]).toMatchObject({
      id: 'fd-8821',
      status: 'HALFTIME',
      homeScore: 1,
      awayScore: 1,
      minute: 45,
    });
  });

  it('LiveSyncService birinchi provayder xato bersa, keyingi provayderga o‘tib sinxronlaydi va jadvalni yangilaydi', async () => {
    const matches = new MatchesService({ seedMode: 'minimal' });
    const theSportsDb = new TheSportsDbProvider();
    const espn = new EspnSoccerProvider();
    const apiFootball = new ApiFootballProvider();
    const footballData = new FootballDataProvider();

    jest.spyOn(theSportsDb, 'fetchMatches').mockRejectedValue(new Error('network down'));
    jest.spyOn(espn, 'fetchMatches').mockResolvedValue([
      {
        id: 'espn-eng.1-1',
        competition: 'Premier League',
        season: '2026',
        round: 30,
        kickoffAt: '2026-04-10T15:00:00Z',
        stadium: 'Etihad Stadium',
        homeTeam: {
          id: 'man-city',
          name: 'Manchester City',
          shortName: 'MCI',
          city: 'Manchester',
          primaryColor: '#6CABDD',
          secondaryColor: '#FFFFFF',
        },
        awayTeam: {
          id: 'chelsea',
          name: 'Chelsea',
          shortName: 'CHE',
          city: 'London',
          primaryColor: '#034694',
          secondaryColor: '#FFFFFF',
        },
        homeScore: 2,
        awayScore: 0,
        status: 'FINISHED',
        minute: 90,
        extra: 0,
        events: [
          {
            eventId: 'e-h1',
            source: 'espn',
            matchId: 'espn-eng.1-1',
            minute: 30,
            extra: 0,
            kind: 'GOAL',
            team: 'home',
            player: 'E. Haaland',
          },
        ],
        provider: 'espn',
      },
    ]);

    const syncSvc = new LiveSyncService(
      matches,
      theSportsDb,
      espn,
      apiFootball,
      footballData,
    );

    const result = await syncSvc.sync({ provider: 'auto' });
    expect(result.ok).toBe(true);
    expect(result.provider).toBe('espn');
    expect(result.upsertedCount).toBe(1);

    const standings = new StandingsService(matches).forCompetition('Premier League');
    expect(standings[0]).toMatchObject({
      team: 'Manchester City',
      points: 3,
      goalsFor: 2,
    });
    const scorers = new StandingsService(matches).scorersForCompetition('Premier League');
    expect(scorers[0]).toMatchObject({ player: 'E. Haaland', goals: 1 });
  });
});
