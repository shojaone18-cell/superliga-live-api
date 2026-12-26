(() => {
  const TEAMS = {
    neftchi: { id: 'neftchi', name: 'Neftchi', shortName: 'NEF', city: 'Farg‘ona', primaryColor: '#116530', secondaryColor: '#F2C94C' },
    paxtakor: { id: 'paxtakor', name: 'Paxtakor', shortName: 'PAX', city: 'Toshkent', primaryColor: '#0B3D91', secondaryColor: '#F5C400' },
    navbahor: { id: 'navbahor', name: 'Navbahor', shortName: 'NAV', city: 'Namangan', primaryColor: '#D62828', secondaryColor: '#FFFFFF' },
    nasaf: { id: 'nasaf', name: 'Nasaf', shortName: 'NAS', city: 'Qarshi', primaryColor: '#C61D23', secondaryColor: '#16335B' },
    lokomotiv: { id: 'lokomotiv', name: 'Lokomotiv', shortName: 'LOK', city: 'Toshkent', primaryColor: '#166534', secondaryColor: '#DC2626' },
    okmk: { id: 'okmk', name: 'OKMK', shortName: 'OKM', city: 'Olmaliq', primaryColor: '#0A4D68', secondaryColor: '#F28C28' },
    buxoro: { id: 'buxoro', name: 'Buxoro', shortName: 'BUX', city: 'Buxoro', primaryColor: '#1D4ED8', secondaryColor: '#F59E0B' },
    qizilqum: { id: 'qizilqum', name: 'Qizilqum', shortName: 'QIZ', city: 'Navoiy', primaryColor: '#B45309', secondaryColor: '#1F2937' },
    dinamo: { id: 'dinamo', name: 'Dinamo', shortName: 'DIN', city: 'Samarqand', primaryColor: '#0369A1', secondaryColor: '#FFFFFF' },
    sogdiyona: { id: 'sogdiyona', name: 'So‘g‘diyona', shortName: 'SOG', city: 'Jizzax', primaryColor: '#1D4ED8', secondaryColor: '#FFFFFF' },
    andijon: { id: 'andijon', name: 'Andijon', shortName: 'AND', city: 'Andijon', primaryColor: '#B91C1C', secondaryColor: '#1E3A8A' },
    surxon: { id: 'surxon', name: 'Surxon', shortName: 'SUR', city: 'Termiz', primaryColor: '#15803D', secondaryColor: '#FFFFFF' },
    xorazm: { id: 'xorazm', name: 'Xorazm', shortName: 'XOR', city: 'Urganch', primaryColor: '#047857', secondaryColor: '#FBBF24' },
    bunyodkor: { id: 'bunyodkor', name: 'Bunyodkor', shortName: 'BUN', city: 'Toshkent', primaryColor: '#14213D', secondaryColor: '#E63946' },
    qoqon: { id: 'qoqon', name: 'Qo‘qon-1912', shortName: 'QOQ', city: 'Qo‘qon', primaryColor: '#1E40AF', secondaryColor: '#FFFFFF' },
    mashal: { id: 'mashal', name: 'Mash’al', shortName: 'MAS', city: 'Muborak', primaryColor: '#0F766E', secondaryColor: '#FACC15' },
    metallurg: { id: 'metallurg', name: 'Metallurg', shortName: 'MET', city: 'Bekobod', primaryColor: '#334155', secondaryColor: '#EA580C' },
    shurtan: { id: 'shurtan', name: 'Sho‘rtan', shortName: 'SHO', city: 'G‘uzor', primaryColor: '#0369A1', secondaryColor: '#EAB308' },
    aral: { id: 'aral', name: 'Aral', shortName: 'ARA', city: 'Nukus', primaryColor: '#0284C7', secondaryColor: '#FACC15' },
    olimpik: { id: 'olimpik', name: 'Olimpik', shortName: 'OLI', city: 'Toshkent', primaryColor: '#0E7490', secondaryColor: '#FFFFFF' },
  };

  const ESPN_LEAGUE_LABELS = {
    'eng.1': 'Premier League',
    'esp.1': 'La Liga',
    'uefa.champions': 'UEFA Chempionlar Ligasi',
    'ita.1': 'Serie A',
    'ger.1': 'Bundesliga',
    'afc.champions': 'OFK Chempionlar Ligasi',
  };

  const PALETTE = [
    ['#0B3D91', '#F5C400'],
    ['#0E5A3E', '#F2C94C'],
    ['#B91C1C', '#FFFFFF'],
    ['#0A4D68', '#F28C28'],
    ['#1D4ED8', '#FFFFFF'],
    ['#15803D', '#FFFFFF'],
    ['#334155', '#EA580C'],
    ['#0F766E', '#FACC15'],
  ];

  const fin = (id, comp, round, date, stadium, h, a, hs, as, scorers = []) => ({
    id, competition: comp, season: '2026', round, kickoffAt: date, stadium,
    homeTeam: { ...TEAMS[h] }, awayTeam: { ...TEAMS[a] },
    homeScore: hs, awayScore: as, status: 'FINISHED', minute: 90, extra: 3,
    events: [
      { eventId: `${id}-ko`, minute: 1, extra: 0, kind: 'KICKOFF' },
      ...scorers.map((s, i) => ({ eventId: `${id}-g${i + 1}`, minute: s[0], extra: 0, kind: s[3] || 'GOAL', team: s[1], player: s[2] })),
      { eventId: `${id}-ft`, minute: 90, extra: 3, kind: 'FULLTIME' },
    ],
  });

  function createSeed() {
    return [
      fin('sl-101','Superliga',1,'2026-03-06T14:00:00Z','Paxtakor stadioni','paxtakor','bunyodkor',2,0,[[24,'home','D. Cheran'],[68,'home','A. Turg‘unboyev']]),
      fin('sl-102','Superliga',1,'2026-03-06T16:00:00Z','Qarshi Markaziy','nasaf','okmk',2,1,[[19,'home','H. Norchayev'],[51,'away','X. G‘iyosov','PENALTY_GOAL'],[83,'home','O. Bozorov']]),
      fin('sl-103','Superliga',1,'2026-03-07T13:30:00Z','Namangan Markaziy','navbahor','andijon',3,1,[[12,'home','J. Iskanderov'],[40,'away','B. Abdumannopov'],[61,'home','A. Sobirjonov'],[88,'home','T. Tabatadze']]),
      fin('sl-104','Superliga',1,'2026-03-07T15:30:00Z','Istiqlol stadioni','neftchi','sogdiyona',2,1,[[18,'home','M. Forss'],[54,'away','L. Doriev'],[79,'home','J. Aliboyev']]),
      fin('sl-105','Superliga',1,'2026-03-08T13:00:00Z','Yoshlar stadioni','qizilqum','dinamo',0,2,[[29,'away','A. Xojimirzayev'],[79,'away','O. O‘rmonjonov']]),
      fin('sl-106','Superliga',1,'2026-03-08T15:00:00Z','Lokomotiv stadioni','lokomotiv','mashal',3,0,[[15,'home','S. Shomurodov'],[48,'home','M. Bikmayev'],[82,'home','S. Shomurodov']]),
      fin('sl-107','Superliga',1,'2026-03-09T13:00:00Z','Buxoro Arena','buxoro','qoqon',2,1,[[27,'home','A. Qayumov'],[60,'away','M. Hasanov'],[86,'home','D. Rahmatullayev']]),
      fin('sl-108','Superliga',1,'2026-03-09T15:00:00Z','Surxon Arena','surxon','xorazm',1,1,[[37,'home','K. Yusupov'],[71,'away','T. Ismoilov']]),
      fin('sl-201','Superliga',2,'2026-03-13T14:00:00Z','Qarshi Markaziy','nasaf','navbahor',2,0,[[38,'home','A. Mozgovoy'],[71,'home','H. Norchayev']]),
      fin('sl-202','Superliga',2,'2026-03-13T16:00:00Z','OKMK majmuasi','okmk','paxtakor',1,2,[[14,'away','D. Cheran'],[49,'home','M. Qosimov'],[85,'away','I. Sergeev']]),
      fin('sl-203','Superliga',2,'2026-03-14T13:30:00Z','Bunyodkor stadioni','bunyodkor','neftchi',0,3,[[21,'away','M. Forss'],[53,'away','M. Forss','PENALTY_GOAL'],[81,'away','A. G‘ulomov']]),
      fin('sl-204','Superliga',2,'2026-03-14T15:30:00Z','Bobur Arena','andijon','surxon',2,2,[[21,'home','I. Mamatkazin'],[44,'away','K. Yusupov'],[60,'home','B. Abdumannopov'],[90,'away','A. G‘ofurov']]),
      fin('sl-205','Superliga',2,'2026-03-15T13:00:00Z','So‘g‘diyona stadioni','sogdiyona','qizilqum',3,0,[[17,'home','L. Doriev'],[53,'home','O. Jo‘rayev'],[81,'home','L. Doriev']]),
      fin('sl-206','Superliga',2,'2026-03-15T15:00:00Z','Dinamo stadioni','dinamo','buxoro',2,1,[[36,'home','O. O‘rmonjonov'],[58,'away','A. Qayumov'],[77,'home','A. Xojimirzayev']]),
      fin('sl-207','Superliga',2,'2026-03-16T13:00:00Z','Xorazm stadioni','xorazm','lokomotiv',1,2,[[25,'home','T. Ismoilov'],[63,'away','S. Shomurodov'],[88,'away','M. Bikmayev']]),
      fin('sl-208','Superliga',2,'2026-03-16T15:00:00Z','Qo‘qon Markaziy','qoqon','mashal',1,0,[[69,'home','M. Hasanov']]),
      fin('sl-301','Superliga',3,'2026-03-20T14:00:00Z','Istiqlol stadioni','neftchi','nasaf',2,1,[[22,'home','M. Forss'],[58,'away','O. Bozorov'],[84,'home','A. G‘ulomov']]),
      fin('sl-302','Superliga',3,'2026-03-20T16:00:00Z','Paxtakor stadioni','paxtakor','sogdiyona',3,1,[[11,'home','D. Cheran'],[43,'away','L. Doriev'],[66,'home','I. Sergeev'],[89,'home','D. Cheran','PENALTY_GOAL']]),
      fin('sl-303','Superliga',3,'2026-03-21T13:30:00Z','Namangan Markaziy','navbahor','okmk',2,1,[[31,'home','T. Tabatadze'],[55,'away','X. G‘iyosov'],[77,'home','J. Iskanderov','PENALTY_GOAL']]),
      fin('sl-304','Superliga',3,'2026-03-21T15:30:00Z','Surxon Arena','surxon','dinamo',1,1,[[18,'away','A. Xojimirzayev'],[62,'home','K. Yusupov']]),
      fin('sl-305','Superliga',3,'2026-03-22T13:00:00Z','Lokomotiv stadioni','lokomotiv','buxoro',1,1,[[40,'home','S. Shomurodov'],[73,'away','A. Qayumov']]),
      fin('sl-306','Superliga',3,'2026-03-22T15:00:00Z','Yoshlar stadioni','qizilqum','andijon',1,2,[[25,'away','B. Abdumannopov'],[59,'home','E. Boymatov'],[86,'away','I. Mamatkazin']]),
      fin('sl-307','Superliga',3,'2026-03-23T13:00:00Z','Bahrom Vafoev','mashal','xorazm',0,2,[[33,'away','T. Ismoilov'],[78,'away','A. Bobojonov']]),
      fin('sl-308','Superliga',3,'2026-03-23T15:00:00Z','Bunyodkor stadioni','bunyodkor','qoqon',2,0,[[41,'home','S. Jo‘rabekov'],[74,'home','Sh. Tursunmuhammadov']]),
      { id:'m-1',competition:'Superliga',season:'2026',round:4,kickoffAt:'2026-03-28T14:00:00Z',stadium:'Paxtakor stadioni',homeTeam:{...TEAMS.paxtakor},awayTeam:{...TEAMS.nasaf},homeScore:1,awayScore:1,status:'LIVE',minute:67,extra:0,events:[{eventId:'m-1-ko',minute:1,extra:0,kind:'KICKOFF'},{eventId:'m-1-g1',minute:28,extra:0,kind:'GOAL',team:'home',player:'D. Cheran'},{eventId:'m-1-ht',minute:45,extra:2,kind:'HALFTIME'},{eventId:'m-1-g2',minute:61,extra:0,kind:'GOAL',team:'away',player:'H. Norchayev'}] },
      { id:'sl-402',competition:'Superliga',season:'2026',round:4,kickoffAt:'2026-03-28T14:30:00Z',stadium:'Namangan Markaziy',homeTeam:{...TEAMS.navbahor},awayTeam:{...TEAMS.neftchi},homeScore:1,awayScore:1,status:'HALFTIME',minute:45,extra:2,events:[{eventId:'sl-402-ko',minute:1,extra:0,kind:'KICKOFF'},{eventId:'sl-402-g1',minute:19,extra:0,kind:'GOAL',team:'home',player:'J. Iskanderov'},{eventId:'sl-402-g2',minute:41,extra:0,kind:'GOAL',team:'away',player:'M. Forss'},{eventId:'sl-402-ht',minute:45,extra:2,kind:'HALFTIME'}] },
      { id:'sl-403',competition:'Superliga',season:'2026',round:4,kickoffAt:'2026-03-29T13:30:00Z',stadium:'OKMK majmuasi',homeTeam:{...TEAMS.okmk},awayTeam:{...TEAMS.dinamo},homeScore:0,awayScore:0,status:'SCHEDULED',minute:0,extra:0,events:[] },
      { id:'sl-404',competition:'Superliga',season:'2026',round:4,kickoffAt:'2026-03-29T15:30:00Z',stadium:'Bunyodkor stadioni',homeTeam:{...TEAMS.bunyodkor},awayTeam:{...TEAMS.andijon},homeScore:0,awayScore:0,status:'SCHEDULED',minute:0,extra:0,events:[] },
      fin('pl-101','Pro Liga',1,'2026-03-10T12:00:00Z','Metallurg stadioni','metallurg','shurtan',2,1,[[20,'home','S. Qutiboyev'],[48,'away','B. Qodirov'],[76,'home','Sh. Erkinov']]),
      fin('pl-102','Pro Liga',1,'2026-03-10T14:00:00Z','Nukus stadioni','aral','olimpik',1,1,[[35,'home','A. Nietbayev'],[80,'away','R. Jiyanov']]),
      { id:'pl-201',competition:'Pro Liga',season:'2026',round:2,kickoffAt:'2026-03-28T13:00:00Z',stadium:'G‘uzor stadioni',homeTeam:{...TEAMS.shurtan},awayTeam:{...TEAMS.aral},homeScore:0,awayScore:1,status:'LIVE',minute:54,extra:0,events:[{eventId:'pl-201-ko',minute:1,extra:0,kind:'KICKOFF'},{eventId:'pl-201-g1',minute:41,extra:0,kind:'GOAL',team:'away',player:'A. Nietbayev'}] },
      fin('uk-101','O‘zbekiston Kubogi',1,'2026-03-24T14:00:00Z','Paxtakor stadioni','paxtakor','neftchi',2,1,[[30,'home','D. Cheran'],[52,'away','M. Forss'],[78,'home','I. Sergeev']]),
      fin('uk-102','O‘zbekiston Kubogi',1,'2026-03-24T16:00:00Z','Qarshi Markaziy','nasaf','navbahor',1,0,[[65,'home','O. Bozorov']]),
      { id:'uk-201',competition:'O‘zbekiston Kubogi',season:'2026',round:2,kickoffAt:'2026-04-02T14:00:00Z',stadium:'Namangan Markaziy',homeTeam:{...TEAMS.navbahor},awayTeam:{...TEAMS.paxtakor},homeScore:0,awayScore:0,status:'SCHEDULED',minute:0,extra:0,events:[] },
    ];
  }

  const state = {
    matches: [],
    seenEventIds: new Set(),
    activeCompetition: 'Superliga',
    activeMainView: 'table',
    includeLive: false,
    searchQuery: '',
    statusFilter: '',
    roundFilter: '',
    sortBy: 'position',
    sortDir: 'asc',
    expandedMatchId: null,
  };

  const els = {
    compTabs: document.getElementById('competition-tabs'),
    apiStatus: document.getElementById('api-status'),
    themeToggle: document.getElementById('theme-toggle'),
    themeToggleLabel: document.getElementById('theme-toggle-label'),
    errorBanner: document.getElementById('error-banner'),
    errorBannerText: document.getElementById('error-banner-text'),
    errorRetryBtn: document.getElementById('error-retry-btn'),
    stripKicker: document.getElementById('strip-kicker'),
    stripMeta: document.getElementById('strip-meta'),
    featuredMatches: document.getElementById('featured-matches'),
    standingsHeading: document.getElementById('standings-heading'),
    standingsSubtitle: document.getElementById('standings-subtitle'),
    viewTableBtn: document.getElementById('view-table-btn'),
    viewScorersBtn: document.getElementById('view-scorers-btn'),
    tableView: document.getElementById('table-view'),
    scorersView: document.getElementById('scorers-view'),
    clubSearch: document.getElementById('club-search'),
    includeLiveToggle: document.getElementById('include-live-toggle'),
    standingsTable: document.getElementById('standings-table'),
    standingsBody: document.getElementById('standings-body'),
    scorersBody: document.getElementById('scorers-body'),
    zoneLegend: document.getElementById('zone-legend'),
    tabMatches: document.getElementById('tab-matches'),
    tabLiveApi: document.getElementById('tab-live-api'),
    tabIngest: document.getElementById('tab-ingest'),
    panelMatches: document.getElementById('panel-matches'),
    panelLiveApi: document.getElementById('panel-live-api'),
    panelIngest: document.getElementById('panel-ingest'),
    statusFilters: document.getElementById('status-filters'),
    roundFilter: document.getElementById('round-filter'),
    matchList: document.getElementById('match-list'),
    providerList: document.getElementById('provider-list'),
    liveSyncForm: document.getElementById('live-sync-form'),
    syncProvider: document.getElementById('sync-provider'),
    syncLeague: document.getElementById('sync-league'),
    syncFeedback: document.getElementById('sync-feedback'),
    syncSubmitBtn: document.getElementById('sync-submit-btn'),
    ingestForm: document.getElementById('ingest-form'),
    ingestMatch: document.getElementById('ingest-match'),
    ingestKind: document.getElementById('ingest-kind'),
    ingestTeamRow: document.getElementById('ingest-team-row'),
    ingestTeam: document.getElementById('ingest-team'),
    ingestMinute: document.getElementById('ingest-minute'),
    ingestExtra: document.getElementById('ingest-extra'),
    ingestPlayerRow: document.getElementById('ingest-player-row'),
    ingestPlayer: document.getElementById('ingest-player'),
    ingestEventId: document.getElementById('ingest-event-id'),
    regenEventId: document.getElementById('regen-event-id'),
    ingestFeedback: document.getElementById('ingest-feedback'),
    resetSeedBtn: document.getElementById('reset-seed-btn'),
    drawerBackdrop: document.getElementById('club-drawer-backdrop'),
    drawerCrest: document.getElementById('drawer-club-crest'),
    drawerName: document.getElementById('drawer-club-name'),
    drawerMeta: document.getElementById('drawer-club-meta'),
    drawerStats: document.getElementById('drawer-club-stats'),
    drawerMatches: document.getElementById('drawer-club-matches'),
    closeDrawerBtn: document.getElementById('close-drawer-btn'),
  };

  const escapeHtml = (v) => String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const normalizeKey = (v) => v.replace(/[\u2018\u2019\u02BB\u02BC\u0060\u00B4]/g, "'").trim().replace(/\s+/g, ' ').toLowerCase();
  const makeEventId = () => `ev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  function makeExternalTeam(name, shortName, city, color, altColor) {
    const clean = (name || 'Club').trim();
    const id = clean.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'club';
    const hash = Array.from(clean).reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0, 0);
    const [p, s] = PALETTE[hash % PALETTE.length];
    const hex = (c) => (c && /^[0-9a-fA-F]{6}$/.test(c.replace(/^#/, '')) ? `#${c.replace(/^#/, '')}` : null);
    return {
      id,
      name: clean,
      shortName: (shortName || clean.replace(/[^A-Za-z0-9]/g, '').slice(0, 3)).toUpperCase(),
      city: city || 'Xalqaro',
      primaryColor: hex(color) || p,
      secondaryColor: hex(altColor) || s,
    };
  }

  function renderCrest(team, sizeClass = '') {
    const primary = escapeHtml(team.primaryColor || '#0e5a3e');
    const secondary = escapeHtml(team.secondaryColor || '#ffffff');
    const code = escapeHtml((team.shortName || team.name || 'FC').slice(0, 3));
    return `<svg class="club-crest ${sizeClass}" viewBox="0 0 36 36" aria-hidden="true">
      <path d="M18 2L31 7v11c0 7.4-5.4 13.4-13 16-7.6-2.6-13-8.6-13-16V7L18 2z" fill="${primary}" />
      <path d="M18 4.4L28.6 8.5v9.4c0 6.1-4.3 11-10.6 13.3V4.4z" fill="${secondary}" fill-opacity="0.18" />
      <text x="18" y="21.5" text-anchor="middle" fill="#ffffff" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" font-weight="800">${code}</text>
    </svg>`;
  }

  function formatStatusBadge(match) {
    if (match.status === 'LIVE') {
      const min = match.extra > 0 ? `${match.minute}+${match.extra}'` : `${match.minute}'`;
      return `<span class="badge-status badge-live">JONLI ${escapeHtml(min)}</span>`;
    }
    if (match.status === 'HALFTIME') return `<span class="badge-status badge-live">TANAFFUS</span>`;
    if (match.status === 'FINISHED') return `<span class="badge-status badge-finished">YAKUN</span>`;
    const dt = new Date(match.kickoffAt);
    const months = ['yan','fev','mar','apr','may','iyn','iyl','avg','sen','okt','noy','dek'];
    const label = Number.isNaN(dt.getTime()) ? 'REJA' : `${String(dt.getUTCDate()).padStart(2,'0')} ${months[dt.getUTCMonth()]}`;
    return `<span class="badge-status badge-scheduled">${escapeHtml(label)}</span>`;
  }

  function formatEventLabel(ev, match) {
    const side = ev.team === 'home' ? match.homeTeam.shortName : ev.team === 'away' ? match.awayTeam.shortName : '';
    const who = ev.player ? `${ev.player} (${side})` : side;
    if (ev.kind === 'KICKOFF') return { text: 'O‘yin boshlandi', tag: 'KO' };
    if (ev.kind === 'HALFTIME') return { text: 'Birinchi bo‘lim yakuni', tag: 'HT' };
    if (ev.kind === 'FULLTIME') return { text: 'O‘yin yakunlandi', tag: 'FT' };
    if (ev.kind === 'GOAL') return { text: `Gol — ${who}`, tag: 'GOL' };
    if (ev.kind === 'PENALTY_GOAL') return { text: `Penaltidan gol — ${who}`, tag: 'PEN' };
    if (ev.kind === 'OWN_GOAL') return { text: `Avtogol — ${who}`, tag: 'AG' };
    return { text: ev.kind, tag: ev.kind };
  }

  function computeStandings(comp) {
    const key = normalizeKey(comp);
    const list = state.matches.filter((m) => normalizeKey(m.competition) === key);
    const map = new Map();
    const ensure = (t) => {
      if (!map.has(t.id)) {
        map.set(t.id, {
          position: 0, teamId: t.id, team: t.name, shortName: t.shortName, city: t.city,
          primaryColor: t.primaryColor, secondaryColor: t.secondaryColor,
          played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0, form: [], zone: null,
        });
      }
      return map.get(t.id);
    };
    list.forEach((m) => { ensure(m.homeTeam); ensure(m.awayTeam); });
    list.slice().sort((a,b) => new Date(a.kickoffAt) - new Date(b.kickoffAt)).forEach((m) => {
      const counts = m.status === 'FINISHED' || (state.includeLive && (m.status === 'LIVE' || m.status === 'HALFTIME'));
      if (!counts) return;
      const h = ensure(m.homeTeam), a = ensure(m.awayTeam);
      h.played++; a.played++;
      h.goalsFor += m.homeScore; h.goalsAgainst += m.awayScore; h.goalDifference = h.goalsFor - h.goalsAgainst;
      a.goalsFor += m.awayScore; a.goalsAgainst += m.homeScore; a.goalDifference = a.goalsFor - a.goalsAgainst;
      const pf = (r, x) => { r.form.push(x); if (r.form.length > 5) r.form.shift(); };
      if (m.homeScore > m.awayScore) { h.won++; h.points += 3; a.lost++; pf(h,'W'); pf(a,'L'); }
      else if (m.homeScore < m.awayScore) { a.won++; a.points += 3; h.lost++; pf(h,'L'); pf(a,'W'); }
      else { h.drawn++; h.points += 1; a.drawn++; a.points += 1; pf(h,'D'); pf(a,'D'); }
    });
    const sorted = Array.from(map.values()).sort((a,b) =>
      b.points - a.points || b.goalDifference - a.goalDifference || b.goalsFor - a.goalsFor || b.won - a.won || a.team.localeCompare(b.team,'uz')
    );
    return sorted.map((r, i) => {
      const pos = i + 1;
      let zone = null;
      if (key === 'superliga' && sorted.length >= 6) {
        if (pos === 1) zone = 'ACL_ELITE';
        else if (pos === 2) zone = 'ACL_TWO';
        else if (pos === sorted.length - 1) zone = 'RELEGATION_PLAYOFF';
        else if (pos === sorted.length) zone = 'RELEGATION';
      } else if (key === 'pro liga' && sorted.length >= 4) {
        if (pos === 1) zone = 'PROMOTION';
        else if (pos === 2) zone = 'PROMOTION_PLAYOFF';
      }
      return { ...r, position: pos, zone };
    });
  }

  function computeScorers(comp) {
    const key = normalizeKey(comp);
    const list = state.matches.filter((m) => normalizeKey(m.competition) === key && (m.status === 'FINISHED' || m.status === 'LIVE' || m.status === 'HALFTIME'));
    const map = new Map();
    list.forEach((m) => {
      m.events.forEach((ev) => {
        if (ev.kind !== 'GOAL' && ev.kind !== 'PENALTY_GOAL') return;
        if (!ev.player) return;
        const team = ev.team === 'home' ? m.homeTeam : ev.team === 'away' ? m.awayTeam : null;
        if (!team) return;
        const k = `${team.id}::${ev.player.toLowerCase()}`;
        if (!map.has(k)) map.set(k, { player: ev.player, team, goals: 0, penalties: 0, mIds: new Set() });
        const e = map.get(k);
        e.goals++;
        if (ev.kind === 'PENALTY_GOAL') e.penalties++;
        e.mIds.add(m.id);
      });
    });
    return Array.from(map.values())
      .sort((a,b) => b.goals - a.goals || a.penalties - b.penalties || b.mIds.size - a.mIds.size || a.player.localeCompare(b.player,'uz'))
      .slice(0, 15)
      .map((e, i) => ({ rank: i + 1, player: e.player, teamId: e.team.id, team: e.team.name, shortName: e.team.shortName, primaryColor: e.team.primaryColor, secondaryColor: e.team.secondaryColor, goals: e.goals, penalties: e.penalties, matchesScored: e.mIds.size }));
  }

  function ingestEvent(ev) {
    const m = state.matches.find((x) => x.id === ev.matchId);
    if (!m) throw new Error(`O‘yin topilmadi: ${ev.matchId}`);
    if (state.seenEventIds.has(ev.eventId)) return { accepted: false, duplicate: true, match: m };
    if (m.status === 'FINISHED') {
      if (ev.kind === 'FULLTIME') { state.seenEventIds.add(ev.eventId); return { accepted: false, duplicate: true, match: m }; }
      throw new Error(`Yakunlangan o‘yinga (${m.id}) yangi "${ev.kind}" qo‘shib bo‘lmaydi`);
    }
    if (ev.kind === 'KICKOFF') m.status = 'LIVE';
    else if (ev.kind === 'HALFTIME') m.status = 'HALFTIME';
    else if (ev.kind === 'FULLTIME') m.status = 'FINISHED';
    else if (ev.kind === 'GOAL' || ev.kind === 'PENALTY_GOAL') {
      if (ev.team === 'home') m.homeScore++; else m.awayScore++;
      if (m.status === 'SCHEDULED' || m.status === 'HALFTIME') m.status = 'LIVE';
    } else if (ev.kind === 'OWN_GOAL') {
      if (ev.team === 'home') m.awayScore++; else m.homeScore++;
      if (m.status === 'SCHEDULED' || m.status === 'HALFTIME') m.status = 'LIVE';
    }
    if (ev.minute > m.minute || (ev.minute === m.minute && ev.extra > m.extra)) { m.minute = ev.minute; m.extra = ev.extra; }
    m.events.push({ ...ev });
    state.seenEventIds.add(ev.eventId);
    return { accepted: true, duplicate: false, match: m };
  }

  async function syncFromEspn(leagueSlug) {
    const url = `https://site.api.espn.com/apis/site/v2/sports/soccer/${encodeURIComponent(leagueSlug)}/scoreboard`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`ESPN HTTP ${res.status}`);
    const data = await res.json();
    const events = Array.isArray(data.events) ? data.events : [];
    const compName = ESPN_LEAGUE_LABELS[leagueSlug] || data.leagues?.[0]?.name || leagueSlug;
    let count = 0;

    for (const ev of events) {
      const comp = ev.competitions?.[0];
      if (!ev.id || !comp?.competitors?.length) continue;
      const hc = comp.competitors.find((c) => c.homeAway === 'home');
      const ac = comp.competitors.find((c) => c.homeAway === 'away');
      if (!hc?.team?.displayName || !ac?.team?.displayName) continue;

      const st = comp.status?.type || {};
      const status = st.completed || st.state === 'post' ? 'FINISHED'
        : String(st.name || '').includes('HALFTIME') ? 'HALFTIME'
        : st.state === 'in' ? 'LIVE' : 'SCHEDULED';
      const minMatch = String(comp.status?.displayClock || '').match(/\d+/);
      const matchId = `espn-${leagueSlug}-${ev.id}`;
      const matchEvents = (comp.details || [])
        .filter((d) => d.scoringPlay)
        .map((d, i) => ({
          eventId: `${matchId}-g${i + 1}`,
          minute: Number(String(d.clock?.displayValue || '1').match(/\d+/)?.[0] || 1),
          extra: 0,
          kind: d.ownGoal ? 'OWN_GOAL' : d.penaltyKick ? 'PENALTY_GOAL' : 'GOAL',
          team: d.team?.id === hc.id ? 'home' : 'away',
          player: d.athletesInvolved?.[0]?.shortName || d.athletesInvolved?.[0]?.displayName,
        }));

      const rec = {
        id: matchId,
        competition: compName,
        season: String(ev.season?.year || '2026'),
        round: 1,
        kickoffAt: ev.date || new Date().toISOString(),
        stadium: comp.venue?.fullName || 'Stadion',
        homeTeam: makeExternalTeam(hc.team.displayName, hc.team.abbreviation, hc.team.location, hc.team.color, hc.team.alternateColor),
        awayTeam: makeExternalTeam(ac.team.displayName, ac.team.abbreviation, ac.team.location, ac.team.color, ac.team.alternateColor),
        homeScore: Number(hc.score) || 0,
        awayScore: Number(ac.score) || 0,
        status,
        minute: status === 'FINISHED' ? 90 : status === 'HALFTIME' ? 45 : (minMatch ? Number(minMatch[0]) : 0),
        extra: 0,
        events: matchEvents,
      };
      const idx = state.matches.findIndex((m) => m.id === matchId);
      if (idx >= 0) state.matches[idx] = rec; else state.matches.push(rec);
      count++;
    }
    return { competition: compName, count };
  }

  async function syncFromTheSportsDb() {
    const url = 'https://www.thesportsdb.com/api/v1/json/3/eventsseason.php?id=4794&s=2026';
    const res = await fetch(url);
    if (!res.ok) throw new Error(`TheSportsDB HTTP ${res.status}`);
    const data = await res.json();
    const events = Array.isArray(data.events) ? data.events : [];
    let count = 0;

    for (const ev of events) {
      if (!ev.idEvent || !ev.strHomeTeam || !ev.strAwayTeam) continue;
      const hs = ev.intHomeScore !== null && ev.intHomeScore !== '' ? Number(ev.intHomeScore) : null;
      const as = ev.intAwayScore !== null && ev.intAwayScore !== '' ? Number(ev.intAwayScore) : null;
      const hasScore = hs !== null && as !== null && Number.isFinite(hs) && Number.isFinite(as);
      const rawStatus = String(ev.strStatus || '').toUpperCase();
      const status = rawStatus === 'HT' ? 'HALFTIME'
        : ['FT','AET','PEN','MATCH FINISHED'].includes(rawStatus) || hasScore ? 'FINISHED'
        : /^\d+/.test(rawStatus) ? 'LIVE' : 'SCHEDULED';
      const matchId = `tsdb-${ev.idEvent}`;
      const rec = {
        id: matchId,
        competition: 'Superliga (Live API)',
        season: ev.strSeason || '2026',
        round: Number(ev.intRound) || 1,
        kickoffAt: ev.strTimestamp || (ev.dateEvent ? `${ev.dateEvent}T14:00:00Z` : new Date().toISOString()),
        stadium: ev.strVenue || 'Markaziy stadion',
        homeTeam: makeExternalTeam(ev.strHomeTeam),
        awayTeam: makeExternalTeam(ev.strAwayTeam),
        homeScore: hasScore ? hs : 0,
        awayScore: hasScore ? as : 0,
        status,
        minute: status === 'FINISHED' ? 90 : 0,
        extra: 0,
        events: [],
      };
      const idx = state.matches.findIndex((m) => m.id === matchId);
      if (idx >= 0) state.matches[idx] = rec; else state.matches.push(rec);
      count++;
    }
    return { competition: 'Superliga (Live API)', count };
  }

  function renderProviders() {
    const items = [
      { title: 'ESPN Public Soccer API', desc: 'Premier League, La Liga, UCL, Serie A, OFK CL — jonli hisoblar', ready: true },
      { title: 'TheSportsDB v1 (#4794)', desc: 'O‘zbekiston Superligasi (2026) rasmiy o‘yinlari', ready: true },
      { title: 'API-Football v3 (NestJS Backend)', desc: 'Superliga (#369), Pro Liga (#370), 1000+ liga (.env orqali)', ready: false },
      { title: 'Football-Data.org v4 (NestJS Backend)', desc: 'Yevropa Top-5 ligalari (.env orqali)', ready: false },
    ];
    els.providerList.innerHTML = items.map((p) => `
      <div class="provider-card">
        <div class="provider-card-head">
          <span class="provider-title">${escapeHtml(p.title)}</span>
          <span class="${p.ready ? 'provider-badge-ready' : 'provider-badge-key'}">${p.ready ? 'TAYYOR' : 'BACKEND'}</span>
        </div>
        <div class="provider-desc">${escapeHtml(p.desc)}</div>
      </div>
    `).join('');
  }

  function renderAll() {
    const comps = Array.from(new Set(state.matches.map((m) => m.competition)));
    if (!comps.includes(state.activeCompetition)) state.activeCompetition = comps[0];

    els.compTabs.innerHTML = comps.map((c) => `<button type="button" class="comp-btn ${c === state.activeCompetition ? 'is-active' : ''}" data-comp="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('');

    const totalLive = state.matches.filter((m) => m.status === 'LIVE' || m.status === 'HALFTIME').length;
    els.apiStatus.querySelector('.status-text').textContent = `Jonli · ${totalLive} o‘yin`;

    const compMatches = state.matches.filter((m) => m.competition === state.activeCompetition);
    const rounds = Array.from(new Set(compMatches.map((m) => m.round))).sort((a,b) => b - a);
    els.roundFilter.innerHTML = '<option value="">Barcha turlar</option>' + rounds.map((r) => `<option value="${r}">${r}-tur</option>`).join('');
    if (state.roundFilter && rounds.includes(Number(state.roundFilter))) els.roundFilter.value = state.roundFilter;
    else { state.roundFilter = ''; els.roundFilter.value = ''; }

    const prio = { LIVE: 0, HALFTIME: 1, SCHEDULED: 2, FINISHED: 3 };
    const featured = [...compMatches].sort((a,b) => (prio[a.status] ?? 4) - (prio[b.status] ?? 4) || b.round - a.round).slice(0, 4);
    const compLive = compMatches.filter((m) => m.status === 'LIVE' || m.status === 'HALFTIME').length;
    els.stripKicker.textContent = `${state.activeCompetition.toUpperCase()} · ASOSIY O‘YINLAR`;
    els.stripMeta.textContent = compLive > 0 ? `${compLive} ta o‘yin jonli davom etmoqda` : `Jami ${compMatches.length} ta o‘yin`;

    els.featuredMatches.innerHTML = featured.map((m) => `
      <button type="button" class="strip-card" data-match-jump="${escapeHtml(m.id)}">
        <div class="strip-card-head">
          <span>${m.round}-tur · ${escapeHtml(m.stadium)}</span>
          ${formatStatusBadge(m)}
        </div>
        <div class="strip-teams">
          <div class="strip-team-row">
            <div class="team-inline">${renderCrest(m.homeTeam, 'club-crest-sm')}<span class="team-inline-name">${escapeHtml(m.homeTeam.name)}</span></div>
            <span class="strip-score">${m.status === 'SCHEDULED' ? '—' : m.homeScore}</span>
          </div>
          <div class="strip-team-row">
            <div class="team-inline">${renderCrest(m.awayTeam, 'club-crest-sm')}<span class="team-inline-name">${escapeHtml(m.awayTeam.name)}</span></div>
            <span class="strip-score">${m.status === 'SCHEDULED' ? '—' : m.awayScore}</span>
          </div>
        </div>
      </button>`).join('');

    const rows = computeStandings(state.activeCompetition);
    els.standingsHeading.textContent = state.activeCompetition;
    els.standingsSubtitle.textContent = state.includeLive
      ? `2026-yilgi mavsum · ${rows.length} klub · Jonli hisoblar kiritilgan`
      : `2026-yilgi mavsum · ${rows.length} klub · Rasmiy yakunlangan o‘yinlar`;

    const q = state.searchQuery.trim().toLowerCase();
    const shown = (q ? rows.filter((r) => r.team.toLowerCase().includes(q) || r.city.toLowerCase().includes(q)) : [...rows]).sort((a,b) => {
      const dir = state.sortDir === 'asc' ? 1 : -1;
      if (state.sortBy === 'team') return a.team.localeCompare(b.team, 'uz') * dir;
      return ((a[state.sortBy] - b[state.sortBy]) * dir) || (a.position - b.position);
    });

    els.standingsBody.innerHTML = shown.length === 0
      ? '<tr><td colspan="10" class="table-empty">Klub topilmadi.</td></tr>'
      : shown.map((row) => {
          const gdClass = row.goalDifference > 0 ? 'col-gd-pos' : row.goalDifference < 0 ? 'col-gd-neg' : '';
          const gdLabel = row.goalDifference > 0 ? `+${row.goalDifference}` : String(row.goalDifference);
          const formHtml = row.form.length === 0 ? '<span style="color:var(--ink-faint)">—</span>'
            : row.form.map((r) => `<span class="form-pill form-${r}">${r === 'W' ? 'G‘' : r === 'D' ? 'D' : 'M'}</span>`).join('');
          return `<tr data-team-id="${escapeHtml(row.teamId)}" data-zone="${escapeHtml(row.zone || '')}">
            <td class="col-pos">${row.position}</td>
            <td><div class="club-cell">${renderCrest(row)}<div><div class="club-name">${escapeHtml(row.team)}</div><div class="club-city">${escapeHtml(row.city)}</div></div></div></td>
            <td class="col-num">${row.played}</td><td class="col-num">${row.won}</td><td class="col-num">${row.drawn}</td><td class="col-num">${row.lost}</td>
            <td class="col-num hide-sm">${row.goalsFor}:${row.goalsAgainst}</td>
            <td class="col-num ${gdClass}">${gdLabel}</td>
            <td class="col-pts">${row.points}</td>
            <td class="hide-md"><div class="form-strip">${formHtml}</div></td>
          </tr>`;
        }).join('');

    const scorers = computeScorers(state.activeCompetition).filter((s) => !q || s.player.toLowerCase().includes(q) || s.team.toLowerCase().includes(q));
    els.scorersBody.innerHTML = scorers.length === 0
      ? '<tr><td colspan="6" class="table-empty">Gol mualliflari hali qayd etilmagan.</td></tr>'
      : scorers.map((s) => `<tr data-team-id="${escapeHtml(s.teamId)}"><td class="col-pos">${s.rank}</td><td><div class="club-name">${escapeHtml(s.player)}</div></td><td><div class="team-inline">${renderCrest(s,'club-crest-sm')}<span class="team-inline-name">${escapeHtml(s.team)}</span></div></td><td class="col-num">${s.matchesScored}</td><td class="col-num">${s.penalties}</td><td class="col-pts">${s.goals}</td></tr>`).join('');

    const key = state.activeCompetition.toLowerCase();
    const legendItems = key === 'superliga'
      ? [{ color: 'var(--acl-elite)', label: 'OFK Chempionlar Ligasi Elite' }, { color: 'var(--acl-two)', label: 'OFK Chempionlar Ligasi 2' }, { color: 'var(--playoff)', label: 'O‘tish o‘yini (Pley-off)' }, { color: 'var(--relegation)', label: 'Pro Ligaga tushish' }]
      : key === 'pro liga'
        ? [{ color: 'var(--acl-elite)', label: 'Superligaga yo‘llanma' }, { color: 'var(--acl-two)', label: 'Superliga pley-off' }]
        : [{ color: 'var(--pitch)', label: `${state.activeCompetition} turnir jadvali` }];
    els.zoneLegend.innerHTML = legendItems.map((i) => `<span class="legend-item"><span class="legend-swatch" style="background:${i.color}"></span><span>${escapeHtml(i.label)}</span></span>`).join('');

    const mFiltered = compMatches.filter((m) => {
      if (state.roundFilter && m.round !== Number(state.roundFilter)) return false;
      if (!state.statusFilter) return true;
      return state.statusFilter === 'LIVE' ? (m.status === 'LIVE' || m.status === 'HALFTIME') : m.status === state.statusFilter;
    }).sort((a,b) => b.round - a.round);

    els.matchList.innerHTML = mFiltered.length === 0
      ? '<div class="table-empty">Tanlangan filtr bo‘yicha o‘yin topilmadi.</div>'
      : mFiltered.map((m) => {
          const isExp = state.expandedMatchId === m.id;
          const score = m.status === 'SCHEDULED' ? 'vs' : `${m.homeScore} : ${m.awayScore}`;
          const evHtml = isExp ? `<div class="match-events-drawer">${m.events.length === 0 ? '<div style="color:var(--ink-muted)">Hozircha voqealar yo‘q.</div>' : m.events.map((ev) => {
            const info = formatEventLabel(ev, m);
            const min = ev.extra > 0 ? `${ev.minute}+${ev.extra}'` : `${ev.minute}'`;
            return `<div class="event-line"><span class="event-min">${escapeHtml(min)}</span><span class="event-desc">${escapeHtml(info.text)}</span><span class="event-tag">${escapeHtml(info.tag)}</span></div>`;
          }).join('')}</div>` : '';
          return `<article class="match-item"><button type="button" class="match-item-btn" data-toggle-match="${escapeHtml(m.id)}"><div class="match-item-meta"><span>${m.round}-tur · ${escapeHtml(m.id)}</span>${formatStatusBadge(m)}</div><div class="match-scoreline"><span class="side-home"><span>${escapeHtml(m.homeTeam.shortName)}</span>${renderCrest(m.homeTeam,'club-crest-sm')}</span><span class="score-pill">${escapeHtml(score)}</span><span class="side-away">${renderCrest(m.awayTeam,'club-crest-sm')}<span>${escapeHtml(m.awayTeam.shortName)}</span></span></div></button>${evHtml}</article>`;
        }).join('');

    const prevSel = els.ingestMatch.value;
    const sortedM = [...compMatches].sort((a,b) => (prio[a.status] ?? 4) - (prio[b.status] ?? 4));
    els.ingestMatch.innerHTML = sortedM.map((m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.id)} · ${escapeHtml(m.homeTeam.name)} — ${escapeHtml(m.awayTeam.name)} [${m.status}]</option>`).join('');
    if (prevSel && sortedM.some((m) => m.id === prevSel)) els.ingestMatch.value = prevSel;
    syncIngestUI();
  }

  function syncIngestUI() {
    const m = state.matches.find((x) => x.id === els.ingestMatch.value);
    if (m) {
      els.ingestTeam.options[0].textContent = `Mezbon (${m.homeTeam.name})`;
      els.ingestTeam.options[1].textContent = `Mehmon (${m.awayTeam.name})`;
    }
    const isGoal = ['GOAL','PENALTY_GOAL','OWN_GOAL'].includes(els.ingestKind.value);
    els.ingestTeamRow.classList.toggle('is-hidden', !isGoal);
    els.ingestPlayerRow.classList.toggle('is-hidden', !isGoal);
  }

  function switchMainView(v) {
    state.activeMainView = v;
    const t = v === 'table';
    els.viewTableBtn.classList.toggle('is-active', t);
    els.viewScorersBtn.classList.toggle('is-active', !t);
    els.tableView.classList.toggle('is-hidden', !t);
    els.scorersView.classList.toggle('is-hidden', t);
  }

  function switchSideTab(tab) {
    [['matches', els.tabMatches, els.panelMatches], ['live-api', els.tabLiveApi, els.panelLiveApi], ['ingest', els.tabIngest, els.panelIngest]].forEach(([id, btn, panel]) => {
      const a = id === tab;
      btn.classList.toggle('is-active', a);
      btn.setAttribute('aria-selected', String(a));
      panel.classList.toggle('is-hidden', !a);
    });
  }

  function openClubDrawer(teamId) {
    const row = computeStandings(state.activeCompetition).find((r) => r.teamId === teamId);
    if (!row) return;
    els.drawerCrest.innerHTML = renderCrest(row, 'club-crest-lg');
    els.drawerName.textContent = row.team;
    els.drawerMeta.textContent = `${row.city} · ${state.activeCompetition} · ${row.position}-o‘rin`;
    els.drawerStats.innerHTML = `
      <div class="stat-tile"><span class="stat-val">${row.points}</span><span class="stat-lbl">Ochko</span></div>
      <div class="stat-tile"><span class="stat-val">${row.played}</span><span class="stat-lbl">O‘yin</span></div>
      <div class="stat-tile"><span class="stat-val">${row.goalsFor}:${row.goalsAgainst}</span><span class="stat-lbl">Gollar</span></div>
      <div class="stat-tile"><span class="stat-val">${row.goalDifference >= 0 ? '+' : ''}${row.goalDifference}</span><span class="stat-lbl">Farq</span></div>`;
    const cm = state.matches.filter((m) => m.competition === state.activeCompetition && (m.homeTeam.id === teamId || m.awayTeam.id === teamId)).sort((a,b) => b.round - a.round);
    els.drawerMatches.innerHTML = cm.map((m) => `<div class="match-item" style="padding:10px 12px;"><div class="match-item-meta"><span>${m.round}-tur · ${escapeHtml(m.stadium)}</span>${formatStatusBadge(m)}</div><div class="match-scoreline"><span class="side-home">${escapeHtml(m.homeTeam.name)}</span><span class="score-pill">${m.status === 'SCHEDULED' ? 'vs' : `${m.homeScore} : ${m.awayScore}`}</span><span class="side-away">${escapeHtml(m.awayTeam.name)}</span></div></div>`).join('');
    els.drawerBackdrop.classList.remove('is-hidden');
  }

  function resetAll() {
    state.matches = createSeed();
    state.seenEventIds = new Set();
    state.matches.forEach((m) => m.events.forEach((e) => state.seenEventIds.add(e.eventId)));
    els.ingestEventId.value = makeEventId();
    renderAll();
  }

  els.compTabs.addEventListener('click', (e) => { const b = e.target.closest('.comp-btn'); if (!b) return; state.activeCompetition = b.dataset.comp; state.roundFilter = ''; state.expandedMatchId = null; renderAll(); });
  els.viewTableBtn.addEventListener('click', () => switchMainView('table'));
  els.viewScorersBtn.addEventListener('click', () => switchMainView('scorers'));
  els.standingsTable.querySelector('thead').addEventListener('click', (e) => {
    const th = e.target.closest('th[data-sort]'); if (!th) return;
    const k = th.dataset.sort;
    if (state.sortBy === k) state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
    else { state.sortBy = k; state.sortDir = k === 'position' || k === 'team' ? 'asc' : 'desc'; }
    renderAll();
  });
  els.clubSearch.addEventListener('input', (e) => { state.searchQuery = e.target.value; renderAll(); });
  els.includeLiveToggle.addEventListener('change', (e) => { state.includeLive = e.target.checked; renderAll(); });
  els.standingsBody.addEventListener('click', (e) => { const tr = e.target.closest('tr[data-team-id]'); if (tr) openClubDrawer(tr.dataset.teamId); });
  els.scorersBody.addEventListener('click', (e) => { const tr = e.target.closest('tr[data-team-id]'); if (tr) openClubDrawer(tr.dataset.teamId); });
  els.featuredMatches.addEventListener('click', (e) => { const c = e.target.closest('[data-match-jump]'); if (!c) return; state.expandedMatchId = c.dataset.matchJump; switchSideTab('matches'); renderAll(); });
  els.tabMatches.addEventListener('click', () => switchSideTab('matches'));
  els.tabLiveApi.addEventListener('click', () => switchSideTab('live-api'));
  els.tabIngest.addEventListener('click', () => switchSideTab('ingest'));
  els.statusFilters.addEventListener('click', (e) => {
    const chip = e.target.closest('.filter-chip'); if (!chip) return;
    state.statusFilter = chip.dataset.status;
    els.statusFilters.querySelectorAll('.filter-chip').forEach((el) => el.classList.toggle('is-active', el === chip));
    renderAll();
  });
  els.roundFilter.addEventListener('change', (e) => { state.roundFilter = e.target.value; renderAll(); });
  els.matchList.addEventListener('click', (e) => { const b = e.target.closest('[data-toggle-match]'); if (!b) return; state.expandedMatchId = state.expandedMatchId === b.dataset.toggleMatch ? null : b.dataset.toggleMatch; renderAll(); });
  els.ingestMatch.addEventListener('change', syncIngestUI);
  els.ingestKind.addEventListener('change', syncIngestUI);
  els.regenEventId.addEventListener('click', () => { els.ingestEventId.value = makeEventId(); });

  els.liveSyncForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    els.syncSubmitBtn.disabled = true;
    els.syncSubmitBtn.textContent = 'Yuklanmoqda…';
    try {
      const prov = els.syncProvider.value;
      const res = prov === 'thesportsdb' ? await syncFromTheSportsDb() : await syncFromEspn(els.syncLeague.value);
      els.syncFeedback.className = 'form-feedback is-ok';
      els.syncFeedback.textContent = res.count > 0
        ? `Jonli yuklandi (${res.competition}): ${res.count} ta o‘yin topildi.`
        : `Ulandi, lekin bugungi kunda faol o‘yinlar ro‘yxati bo‘sh qaytdi.`;
      if (res.count > 0) state.activeCompetition = res.competition;
      renderAll();
    } catch (err) {
      els.syncFeedback.className = 'form-feedback is-warn';
      els.syncFeedback.textContent = `Tashqi API javob bermadi: ${err.message}`;
    } finally {
      els.syncSubmitBtn.disabled = false;
      els.syncSubmitBtn.textContent = 'Hozir jonli yuklash';
    }
  });

  els.ingestForm.addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      const kind = els.ingestKind.value;
      const res = ingestEvent({
        eventId: els.ingestEventId.value.trim() || makeEventId(),
        matchId: els.ingestMatch.value,
        minute: Number(els.ingestMinute.value),
        extra: Number(els.ingestExtra.value),
        kind,
        team: ['GOAL','PENALTY_GOAL','OWN_GOAL'].includes(kind) ? els.ingestTeam.value : undefined,
        player: els.ingestPlayer.value.trim() || undefined,
      });
      els.ingestFeedback.className = res.duplicate ? 'form-feedback is-warn' : 'form-feedback is-ok';
      els.ingestFeedback.textContent = res.duplicate
        ? 'Idempotency himoyasi ishladi: bu eventId allaqachon qayta ishlangan.'
        : `Qabul qilindi: ${res.match.homeTeam.name} ${res.match.homeScore}:${res.match.awayScore} ${res.match.awayTeam.name} (${res.match.status}).`;
      renderAll();
    } catch (err) {
      els.ingestFeedback.className = 'form-feedback is-error';
      els.ingestFeedback.textContent = `Xatolik: ${err.message}`;
    }
  });

  els.resetSeedBtn.addEventListener('click', () => {
    resetAll();
    els.ingestFeedback.className = 'form-feedback is-ok';
    els.ingestFeedback.textContent = 'Barcha o‘yinlar boshlang‘ich holatga qaytarildi.';
  });

  els.closeDrawerBtn.addEventListener('click', () => els.drawerBackdrop.classList.add('is-hidden'));
  els.drawerBackdrop.addEventListener('click', (e) => { if (e.target === els.drawerBackdrop) els.drawerBackdrop.classList.add('is-hidden'); });
  els.errorRetryBtn.addEventListener('click', () => els.errorBanner.classList.add('is-hidden'));

  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    els.themeToggleLabel.textContent = t === 'dark' ? 'Kunduzgi' : 'Tungi';
    try { localStorage.setItem('superliga-theme', t); } catch {}
  }
  els.themeToggle.addEventListener('click', () => applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'));

  try {
    const saved = localStorage.getItem('superliga-theme');
    if (saved === 'dark' || saved === 'light') applyTheme(saved);
  } catch {}

  renderProviders();
  resetAll();
})();
