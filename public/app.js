(() => {
  const state = {
    competitions: [],
    activeCompetition: 'Superliga',
    activeMainView: 'table',
    includeLive: false,
    searchQuery: '',
    statusFilter: '',
    roundFilter: '',
    sortBy: 'position',
    sortDir: 'asc',
    standings: [],
    scorers: [],
    matches: [],
    liveSyncStatus: null,
    sseConnected: false,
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
    ingestApiKey: document.getElementById('ingest-api-key'),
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

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderCrest(team, sizeClass = '') {
    const primary = escapeHtml(team.primaryColor || '#0e5a3e');
    const secondary = escapeHtml(team.secondaryColor || '#ffffff');
    const code = escapeHtml((team.shortName || team.name || 'FC').slice(0, 3));
    return `
      <svg class="club-crest ${sizeClass}" viewBox="0 0 36 36" aria-hidden="true">
        <path d="M18 2L31 7v11c0 7.4-5.4 13.4-13 16-7.6-2.6-13-8.6-13-16V7L18 2z" fill="${primary}" />
        <path d="M18 4.4L28.6 8.5v9.4c0 6.1-4.3 11-10.6 13.3V4.4z" fill="${secondary}" fill-opacity="0.18" />
        <text x="18" y="21.5" text-anchor="middle" fill="#ffffff" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" font-weight="800">${code}</text>
      </svg>
    `;
  }

  function formatStatusBadge(match) {
    if (match.status === 'LIVE') {
      const min = match.extra > 0 ? `${match.minute}+${match.extra}'` : `${match.minute}'`;
      return `<span class="badge-status badge-live">JONLI ${escapeHtml(min)}</span>`;
    }
    if (match.status === 'HALFTIME') {
      return `<span class="badge-status badge-live">TANAFFUS</span>`;
    }
    if (match.status === 'FINISHED') {
      return `<span class="badge-status badge-finished">YAKUN</span>`;
    }
    if (match.status === 'POSTPONED') {
      return `<span class="badge-status badge-finished">QOLDIRILDI</span>`;
    }
    if (match.status === 'CANCELLED') {
      return `<span class="badge-status badge-finished">BEKOR</span>`;
    }
    const dt = new Date(match.kickoffAt);
    const months = [
      'yan', 'fev', 'mar', 'apr', 'may', 'iyn',
      'iyl', 'avg', 'sen', 'okt', 'noy', 'dek',
    ];
    const label = Number.isNaN(dt.getTime())
      ? 'REJA'
      : `${String(dt.getUTCDate()).padStart(2, '0')} ${months[dt.getUTCMonth()]}`;
    return `<span class="badge-status badge-scheduled">${escapeHtml(label)}</span>`;
  }

  function formatEventLabel(ev, match) {
    const sideName =
      ev.team === 'home'
        ? match.homeTeam.shortName
        : ev.team === 'away'
          ? match.awayTeam.shortName
          : '';
    const who = ev.player ? `${ev.player} (${sideName})` : sideName;
    switch (ev.kind) {
      case 'KICKOFF':
        return { text: 'O‘yin boshlandi', tag: 'KO' };
      case 'HALFTIME':
        return { text: 'Birinchi bo‘lim yakuni', tag: 'HT' };
      case 'FULLTIME':
        return { text: 'O‘yin yakunlandi', tag: 'FT' };
      case 'GOAL':
        return { text: `Gol — ${who}`, tag: 'GOL' };
      case 'PENALTY_GOAL':
        return { text: `Penaltidan gol — ${who}`, tag: 'PEN' };
      case 'OWN_GOAL':
        return { text: `Avtogol — ${who}`, tag: 'AG' };
      case 'POSTPONED':
        return { text: 'O‘yin qoldirildi', tag: 'POST' };
      case 'CANCELLED':
        return { text: 'O‘yin bekor qilindi', tag: 'CANC' };
      default:
        return { text: ev.kind, tag: ev.kind };
    }
  }

  function makeEventId() {
    const rand = Math.random().toString(36).slice(2, 6);
    return `ev-${Date.now().toString(36)}-${rand}`;
  }

  function showErrorBanner(msg) {
    if (!msg) {
      els.errorBanner.classList.add('is-hidden');
      return;
    }
    els.errorBannerText.textContent = msg;
    els.errorBanner.classList.remove('is-hidden');
  }

  async function apiFetch(url, options) {
    const res = await fetch(url, { cache: 'no-store', ...options });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = Array.isArray(data.message)
        ? data.message.join('; ')
        : data.message || `HTTP ${res.status}`;
      throw new Error(msg);
    }
    return data;
  }

  function renderApiStatus(health) {
    if (!health) return;
    els.apiStatus.classList.remove('is-error');
    const sseTag = state.sseConnected ? ' · SSE' : '';
    els.apiStatus.querySelector('.status-text').textContent =
      `API OK · ${health.stats.liveMatches} jonli${sseTag}`;
  }

  async function loadHealth() {
    try {
      const health = await apiFetch('/health');
      renderApiStatus(health);
      return health;
    } catch {
      els.apiStatus.classList.add('is-error');
      els.apiStatus.querySelector('.status-text').textContent = 'API uzildi';
      return null;
    }
  }

  async function loadLiveSyncStatus() {
    try {
      state.liveSyncStatus = await apiFetch('/live-sync/status');
      renderProviders();
    } catch {
      // ignore non-critical telemetry failure
    }
  }

  async function loadCompetitions() {
    state.competitions = await apiFetch('/matches/competitions');
    if (
      state.competitions.length > 0 &&
      !state.competitions.some((c) => c.name === state.activeCompetition)
    ) {
      state.activeCompetition = state.competitions[0].name;
    }
    renderCompetitionTabs();
  }

  async function loadActiveCompetitionData() {
    const comp = encodeURIComponent(state.activeCompetition);
    const liveParam = state.includeLive ? '&includeLive=true' : '';
    const [standings, scorers, matches] = await Promise.all([
      apiFetch(`/standings?competition=${comp}${liveParam}`),
      apiFetch(`/standings/scorers?competition=${comp}&limit=15`),
      apiFetch(`/matches?competition=${comp}`),
    ]);

    showErrorBanner('');
    state.standings = standings;
    state.scorers = scorers;
    state.matches = matches;

    populateRoundFilter();
    renderFeaturedStrip();
    renderStandings();
    renderScorers();
    renderMatchList();
    populateIngestMatches();
  }

  function renderCompetitionTabs() {
    els.compTabs.innerHTML = state.competitions
      .map((comp) => {
        const active = comp.name === state.activeCompetition ? 'is-active' : '';
        return `<button type="button" class="comp-btn ${active}" data-comp="${escapeHtml(comp.name)}">${escapeHtml(comp.name)}</button>`;
      })
      .join('');
  }

  function populateRoundFilter() {
    const prev = state.roundFilter;
    const rounds = Array.from(new Set(state.matches.map((m) => m.round))).sort(
      (a, b) => b - a,
    );
    els.roundFilter.innerHTML =
      '<option value="">Barcha turlar</option>' +
      rounds
        .map((r) => `<option value="${r}">${r}-tur</option>`)
        .join('');
    if (prev && rounds.includes(Number(prev))) {
      els.roundFilter.value = prev;
    } else {
      state.roundFilter = '';
      els.roundFilter.value = '';
    }
  }

  function renderFeaturedStrip() {
    const priority = { LIVE: 0, HALFTIME: 1, SCHEDULED: 2, FINISHED: 3 };
    const featured = [...state.matches]
      .sort((a, b) => {
        const pa = priority[a.status] ?? 4;
        const pb = priority[b.status] ?? 4;
        if (pa !== pb) return pa - pb;
        return b.round - a.round;
      })
      .slice(0, 4);

    const liveCount = state.matches.filter(
      (m) => m.status === 'LIVE' || m.status === 'HALFTIME',
    ).length;

    els.stripKicker.textContent = `${state.activeCompetition.toUpperCase()} · ASOSIY O‘YINLAR`;
    els.stripMeta.textContent =
      liveCount > 0
        ? `${liveCount} ta o‘yin jonli davom etmoqda`
        : `Jami ${state.matches.length} ta o‘yin`;

    els.featuredMatches.innerHTML = featured
      .map((m) => {
        const scoreHome = m.status === 'SCHEDULED' ? '—' : m.homeScore;
        const scoreAway = m.status === 'SCHEDULED' ? '—' : m.awayScore;
        return `
          <button type="button" class="strip-card" data-match-jump="${escapeHtml(m.id)}">
            <div class="strip-card-head">
              <span>${escapeHtml(m.round)}-tur · ${escapeHtml(m.stadium)}</span>
              ${formatStatusBadge(m)}
            </div>
            <div class="strip-teams">
              <div class="strip-team-row">
                <div class="team-inline">
                  ${renderCrest(m.homeTeam, 'club-crest-sm')}
                  <span class="team-inline-name">${escapeHtml(m.homeTeam.name)}</span>
                </div>
                <span class="strip-score">${escapeHtml(scoreHome)}</span>
              </div>
              <div class="strip-team-row">
                <div class="team-inline">
                  ${renderCrest(m.awayTeam, 'club-crest-sm')}
                  <span class="team-inline-name">${escapeHtml(m.awayTeam.name)}</span>
                </div>
                <span class="strip-score">${escapeHtml(scoreAway)}</span>
              </div>
            </div>
          </button>
        `;
      })
      .join('');
  }

  function renderStandings() {
    els.standingsHeading.textContent = state.activeCompetition;
    els.standingsSubtitle.textContent = state.includeLive
      ? `2026-yilgi mavsum · ${state.standings.length} klub · Jonli hisoblar kiritilgan`
      : `2026-yilgi mavsum · ${state.standings.length} klub · Rasmiy yakunlangan o‘yinlar`;

    const q = state.searchQuery.trim().toLowerCase();
    const filtered = q
      ? state.standings.filter(
          (row) =>
            row.team.toLowerCase().includes(q) ||
            row.city.toLowerCase().includes(q) ||
            row.shortName.toLowerCase().includes(q),
        )
      : [...state.standings];

    filtered.sort((a, b) => {
      const dir = state.sortDir === 'asc' ? 1 : -1;
      if (state.sortBy === 'team') {
        return a.team.localeCompare(b.team, 'uz') * dir;
      }
      const diff = (a[state.sortBy] - b[state.sortBy]) * dir;
      return diff !== 0 ? diff : a.position - b.position;
    });

    if (filtered.length === 0) {
      els.standingsBody.innerHTML =
        '<tr><td colspan="10" class="table-empty">Qidiruv bo‘yicha klub topilmadi.</td></tr>';
    } else {
      els.standingsBody.innerHTML = filtered
        .map((row) => {
          const gdClass =
            row.goalDifference > 0
              ? 'col-gd-pos'
              : row.goalDifference < 0
                ? 'col-gd-neg'
                : '';
          const gdLabel =
            row.goalDifference > 0
              ? `+${row.goalDifference}`
              : String(row.goalDifference);

          const formHtml =
            row.form.length === 0
              ? '<span style="color:var(--ink-faint)">—</span>'
              : row.form
                  .map((r) => {
                    const uz = r === 'W' ? 'G‘' : r === 'D' ? 'D' : 'M';
                    return `<span class="form-pill form-${r}" title="${uz}">${uz}</span>`;
                  })
                  .join('');

          return `
            <tr data-team-id="${escapeHtml(row.teamId)}" data-zone="${escapeHtml(row.zone || '')}">
              <td class="col-pos">${row.position}</td>
              <td>
                <div class="club-cell">
                  ${renderCrest(row)}
                  <div>
                    <div class="club-name">${escapeHtml(row.team)}</div>
                    <div class="club-city">${escapeHtml(row.city)}</div>
                  </div>
                </div>
              </td>
              <td class="col-num">${row.played}</td>
              <td class="col-num">${row.won}</td>
              <td class="col-num">${row.drawn}</td>
              <td class="col-num">${row.lost}</td>
              <td class="col-num hide-sm">${row.goalsFor}:${row.goalsAgainst}</td>
              <td class="col-num ${gdClass}">${gdLabel}</td>
              <td class="col-pts">${row.points}</td>
              <td class="hide-md"><div class="form-strip">${formHtml}</div></td>
            </tr>
          `;
        })
        .join('');
    }

    renderZoneLegend();
  }

  function renderScorers() {
    const q = state.searchQuery.trim().toLowerCase();
    const list = q
      ? state.scorers.filter(
          (s) =>
            s.player.toLowerCase().includes(q) ||
            s.team.toLowerCase().includes(q),
        )
      : state.scorers;

    if (list.length === 0) {
      els.scorersBody.innerHTML =
        '<tr><td colspan="6" class="table-empty">Bu turnirda gol mualliflari hali qayd etilmagan.</td></tr>';
      return;
    }

    els.scorersBody.innerHTML = list
      .map(
        (s) => `
          <tr data-team-id="${escapeHtml(s.teamId)}">
            <td class="col-pos">${s.rank}</td>
            <td><div class="club-name">${escapeHtml(s.player)}</div></td>
            <td>
              <div class="team-inline">
                ${renderCrest(s, 'club-crest-sm')}
                <span class="team-inline-name">${escapeHtml(s.team)}</span>
              </div>
            </td>
            <td class="col-num">${s.matchesScored}</td>
            <td class="col-num">${s.penalties}</td>
            <td class="col-pts">${s.goals}</td>
          </tr>
        `,
      )
      .join('');
  }

  function renderZoneLegend() {
    const key = state.activeCompetition.toLowerCase();
    let items = [];
    if (key === 'superliga') {
      items = [
        { color: 'var(--acl-elite)', label: 'OFK Chempionlar Ligasi Elite' },
        { color: 'var(--acl-two)', label: 'OFK Chempionlar Ligasi 2' },
        { color: 'var(--playoff)', label: 'O‘tish o‘yini (Pley-off)' },
        { color: 'var(--relegation)', label: 'Pro Ligaga tushish' },
      ];
    } else if (key === 'pro liga') {
      items = [
        { color: 'var(--acl-elite)', label: 'Superligaga to‘g‘ridan-to‘g‘ri yo‘llanma' },
        { color: 'var(--acl-two)', label: 'Superliga pley-off bosqichi' },
      ];
    } else {
      items = [{ color: 'var(--pitch)', label: `${state.activeCompetition} jadvali` }];
    }

    els.zoneLegend.innerHTML = items
      .map(
        (item) => `
          <span class="legend-item">
            <span class="legend-swatch" style="background:${item.color}"></span>
            <span>${escapeHtml(item.label)}</span>
          </span>
        `,
      )
      .join('');
  }

  function renderMatchList() {
    const filtered = state.matches.filter((m) => {
      if (state.roundFilter && m.round !== Number(state.roundFilter)) {
        return false;
      }
      if (!state.statusFilter) return true;
      if (state.statusFilter === 'LIVE') {
        return m.status === 'LIVE' || m.status === 'HALFTIME';
      }
      return m.status === state.statusFilter;
    });

    const sorted = [...filtered].sort((a, b) => {
      if (b.round !== a.round) return b.round - a.round;
      return new Date(b.kickoffAt).getTime() - new Date(a.kickoffAt).getTime();
    });

    if (sorted.length === 0) {
      els.matchList.innerHTML =
        '<div class="table-empty">Tanlangan filtr bo‘yicha o‘yin topilmadi.</div>';
      return;
    }

    els.matchList.innerHTML = sorted
      .map((m) => {
        const isExpanded = state.expandedMatchId === m.id;
        const scoreText =
          m.status === 'SCHEDULED' ? 'vs' : `${m.homeScore} : ${m.awayScore}`;

        const eventsHtml = isExpanded
          ? `
            <div class="match-events-drawer">
              ${
                m.events.length === 0
                  ? '<div style="color:var(--ink-muted)">Hozircha voqealar qayd etilmagan.</div>'
                  : m.events
                      .map((ev) => {
                        const info = formatEventLabel(ev, m);
                        const min =
                          ev.extra > 0
                            ? `${ev.minute}+${ev.extra}'`
                            : `${ev.minute}'`;
                        return `
                          <div class="event-line">
                            <span class="event-min">${escapeHtml(min)}</span>
                            <span class="event-desc">${escapeHtml(info.text)}</span>
                            <span class="event-tag">${escapeHtml(info.tag)}</span>
                          </div>
                        `;
                      })
                      .join('')
              }
            </div>
          `
          : '';

        return `
          <article class="match-item">
            <button type="button" class="match-item-btn" data-toggle-match="${escapeHtml(m.id)}">
              <div class="match-item-meta">
                <span>${escapeHtml(m.round)}-tur · ${escapeHtml(m.id)}</span>
                ${formatStatusBadge(m)}
              </div>
              <div class="match-scoreline">
                <span class="side-home">
                  <span>${escapeHtml(m.homeTeam.shortName)}</span>
                  ${renderCrest(m.homeTeam, 'club-crest-sm')}
                </span>
                <span class="score-pill">${escapeHtml(scoreText)}</span>
                <span class="side-away">
                  ${renderCrest(m.awayTeam, 'club-crest-sm')}
                  <span>${escapeHtml(m.awayTeam.shortName)}</span>
                </span>
              </div>
            </button>
            ${eventsHtml}
          </article>
        `;
      })
      .join('');
  }

  function renderProviders() {
    const info = state.liveSyncStatus;
    if (!info || !Array.isArray(info.providers)) {
      els.providerList.innerHTML =
        '<div class="table-empty">Provayder ma’lumoti yuklanmadi.</div>';
      return;
    }

    els.providerList.innerHTML = info.providers
      .map((p) => {
        const badge = p.configured
          ? '<span class="provider-badge-ready">TAYYOR</span>'
          : '<span class="provider-badge-key">KALIT KERAK</span>';
        return `
          <div class="provider-card">
            <div class="provider-card-head">
              <span class="provider-title">${escapeHtml(p.label)}</span>
              ${badge}
            </div>
            <div class="provider-desc">${escapeHtml(p.coverage)}</div>
          </div>
        `;
      })
      .join('');
  }

  function populateIngestMatches() {
    const previous = els.ingestMatch.value;
    const activeFirst = [...state.matches].sort((a, b) => {
      const rank = (s) =>
        s === 'LIVE' ? 0 : s === 'HALFTIME' ? 1 : s === 'SCHEDULED' ? 2 : 3;
      return rank(a.status) - rank(b.status);
    });

    els.ingestMatch.innerHTML = activeFirst
      .map((m) => {
        const tag = m.status === 'FINISHED' ? '[YAKUN]' : `[${m.status}]`;
        return `<option value="${escapeHtml(m.id)}">${escapeHtml(m.id)} · ${escapeHtml(m.homeTeam.name)} — ${escapeHtml(m.awayTeam.name)} ${tag}</option>`;
      })
      .join('');

    if (previous && activeFirst.some((m) => m.id === previous)) {
      els.ingestMatch.value = previous;
    }
    syncIngestTeamLabels();
  }

  function syncIngestTeamLabels() {
    const match = state.matches.find((m) => m.id === els.ingestMatch.value);
    if (match) {
      els.ingestTeam.options[0].textContent = `Mezbon (${match.homeTeam.name})`;
      els.ingestTeam.options[1].textContent = `Mehmon (${match.awayTeam.name})`;
    }
    const kind = els.ingestKind.value;
    const isGoal =
      kind === 'GOAL' || kind === 'PENALTY_GOAL' || kind === 'OWN_GOAL';
    els.ingestTeamRow.classList.toggle('is-hidden', !isGoal);
    els.ingestPlayerRow.classList.toggle('is-hidden', !isGoal);
  }

  function showBoxFeedback(box, message, type) {
    box.textContent = message;
    box.className = `form-feedback is-${type}`;
  }

  function switchMainView(view) {
    state.activeMainView = view;
    const isTable = view === 'table';
    els.viewTableBtn.classList.toggle('is-active', isTable);
    els.viewTableBtn.setAttribute('aria-selected', String(isTable));
    els.viewScorersBtn.classList.toggle('is-active', !isTable);
    els.viewScorersBtn.setAttribute('aria-selected', String(!isTable));
    els.tableView.classList.toggle('is-hidden', !isTable);
    els.scorersView.classList.toggle('is-hidden', isTable);
  }

  function switchSideTab(tab) {
    const tabs = [
      ['matches', els.tabMatches, els.panelMatches],
      ['live-api', els.tabLiveApi, els.panelLiveApi],
      ['ingest', els.tabIngest, els.panelIngest],
    ];
    for (const [id, btn, panel] of tabs) {
      const active = id === tab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
      panel.classList.toggle('is-hidden', !active);
    }
  }

  function openClubDrawer(teamId) {
    const row = state.standings.find((r) => r.teamId === teamId);
    if (!row) return;

    els.drawerCrest.innerHTML = renderCrest(row, 'club-crest-lg');
    els.drawerName.textContent = row.team;
    els.drawerMeta.textContent = `${row.city} · ${state.activeCompetition} · ${row.position}-o‘rin`;

    els.drawerStats.innerHTML = `
      <div class="stat-tile"><span class="stat-val">${row.points}</span><span class="stat-lbl">Ochko</span></div>
      <div class="stat-tile"><span class="stat-val">${row.played}</span><span class="stat-lbl">O‘yin</span></div>
      <div class="stat-tile"><span class="stat-val">${row.goalsFor}:${row.goalsAgainst}</span><span class="stat-lbl">Gollar</span></div>
      <div class="stat-tile"><span class="stat-val">${row.goalDifference >= 0 ? '+' : ''}${row.goalDifference}</span><span class="stat-lbl">Farq</span></div>
    `;

    const clubMatches = state.matches
      .filter((m) => m.homeTeam.id === teamId || m.awayTeam.id === teamId)
      .sort((a, b) => b.round - a.round);

    els.drawerMatches.innerHTML = clubMatches
      .map((m) => {
        const score =
          m.status === 'SCHEDULED' ? 'vs' : `${m.homeScore} : ${m.awayScore}`;
        return `
          <div class="match-item" style="padding:10px 12px;">
            <div class="match-item-meta">
              <span>${escapeHtml(m.round)}-tur · ${escapeHtml(m.stadium)}</span>
              ${formatStatusBadge(m)}
            </div>
            <div class="match-scoreline">
              <span class="side-home">${escapeHtml(m.homeTeam.name)}</span>
              <span class="score-pill">${escapeHtml(score)}</span>
              <span class="side-away">${escapeHtml(m.awayTeam.name)}</span>
            </div>
          </div>
        `;
      })
      .join('');

    els.drawerBackdrop.classList.remove('is-hidden');
    els.drawerBackdrop.setAttribute('aria-hidden', 'false');
  }

  function closeClubDrawer() {
    els.drawerBackdrop.classList.add('is-hidden');
    els.drawerBackdrop.setAttribute('aria-hidden', 'true');
  }

  function connectLiveStream() {
    if (typeof EventSource === 'undefined') return;
    try {
      const source = new EventSource('/matches/stream');
      source.onopen = () => {
        state.sseConnected = true;
        void loadHealth();
      };
      source.addEventListener('match-update', () => {
        void Promise.all([
          loadHealth(),
          loadCompetitions(),
          loadActiveCompetitionData(),
          loadLiveSyncStatus(),
        ]).catch(() => {});
      });
      source.onerror = () => {
        state.sseConnected = false;
      };
    } catch {
      state.sseConnected = false;
    }
  }

  // Event listeners
  els.compTabs.addEventListener('click', async (e) => {
    const btn = e.target.closest('.comp-btn');
    if (!btn) return;
    const prev = state.activeCompetition;
    state.activeCompetition = btn.dataset.comp;
    state.expandedMatchId = null;
    state.roundFilter = '';
    renderCompetitionTabs();
    try {
      await loadActiveCompetitionData();
    } catch (err) {
      state.activeCompetition = prev;
      renderCompetitionTabs();
      showErrorBanner(`Turnirni yuklab bo‘lmadi: ${err.message}`);
    }
  });

  els.errorRetryBtn.addEventListener('click', () => {
    void loadActiveCompetitionData().catch((err) => {
      showErrorBanner(`Qayta urinishda xatolik: ${err.message}`);
    });
  });

  els.viewTableBtn.addEventListener('click', () => switchMainView('table'));
  els.viewScorersBtn.addEventListener('click', () => switchMainView('scorers'));

  els.standingsTable.querySelector('thead').addEventListener('click', (e) => {
    const th = e.target.closest('th[data-sort]');
    if (!th) return;
    const key = th.dataset.sort;
    if (state.sortBy === key) {
      state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      state.sortBy = key;
      state.sortDir = key === 'position' || key === 'team' ? 'asc' : 'desc';
    }
    renderStandings();
  });

  els.clubSearch.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderStandings();
    renderScorers();
  });

  els.includeLiveToggle.addEventListener('change', async (e) => {
    const next = e.target.checked;
    state.includeLive = next;
    try {
      await loadActiveCompetitionData();
    } catch (err) {
      state.includeLive = !next;
      els.includeLiveToggle.checked = !next;
      showErrorBanner(`Jonli jadvalni yangilab bo‘lmadi: ${err.message}`);
    }
  });

  els.standingsBody.addEventListener('click', (e) => {
    const tr = e.target.closest('tr[data-team-id]');
    if (tr) openClubDrawer(tr.dataset.teamId);
  });

  els.scorersBody.addEventListener('click', (e) => {
    const tr = e.target.closest('tr[data-team-id]');
    if (tr) openClubDrawer(tr.dataset.teamId);
  });

  els.featuredMatches.addEventListener('click', (e) => {
    const card = e.target.closest('[data-match-jump]');
    if (!card) return;
    const matchId = card.dataset.matchJump;
    state.expandedMatchId = matchId;
    switchSideTab('matches');
    renderMatchList();
    if (els.ingestMatch.querySelector(`option[value="${CSS.escape(matchId)}"]`)) {
      els.ingestMatch.value = matchId;
      syncIngestTeamLabels();
    }
  });

  els.tabMatches.addEventListener('click', () => switchSideTab('matches'));
  els.tabLiveApi.addEventListener('click', () => switchSideTab('live-api'));
  els.tabIngest.addEventListener('click', () => switchSideTab('ingest'));

  els.statusFilters.addEventListener('click', (e) => {
    const chip = e.target.closest('.filter-chip');
    if (!chip) return;
    state.statusFilter = chip.dataset.status;
    for (const el of els.statusFilters.querySelectorAll('.filter-chip')) {
      el.classList.toggle('is-active', el === chip);
    }
    renderMatchList();
  });

  els.roundFilter.addEventListener('change', (e) => {
    state.roundFilter = e.target.value;
    renderMatchList();
  });

  els.matchList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-toggle-match]');
    if (!btn) return;
    const id = btn.dataset.toggleMatch;
    state.expandedMatchId = state.expandedMatchId === id ? null : id;
    renderMatchList();
  });

  els.liveSyncForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    els.syncSubmitBtn.disabled = true;
    els.syncSubmitBtn.textContent = 'Sinxronlanmoqda…';

    try {
      const payload = { provider: els.syncProvider.value };
      const league = els.syncLeague.value.trim();
      if (league) payload.league = league;

      const result = await apiFetch('/live-sync/refresh', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': els.ingestApiKey.value.trim(),
        },
        body: JSON.stringify(payload),
      });

      if (result.ok) {
        showBoxFeedback(
          els.syncFeedback,
          `Sinxronlandi (${result.provider}): ${result.upsertedCount} ta o‘yin yangilandi.`,
          'ok',
        );
        await Promise.all([
          loadHealth(),
          loadCompetitions(),
          loadActiveCompetitionData(),
          loadLiveSyncStatus(),
        ]);
      } else {
        showBoxFeedback(
          els.syncFeedback,
          `Tashqi API javob bermadi: ${result.error || 'noma’lum xatolik'}`,
          'warn',
        );
        await loadLiveSyncStatus();
      }
    } catch (err) {
      showBoxFeedback(els.syncFeedback, `Xatolik: ${err.message}`, 'error');
    } finally {
      els.syncSubmitBtn.disabled = false;
      els.syncSubmitBtn.textContent = 'Hozir jonli sinxronlash';
    }
  });

  els.ingestMatch.addEventListener('change', syncIngestTeamLabels);
  els.ingestKind.addEventListener('change', syncIngestTeamLabels);
  els.regenEventId.addEventListener('click', () => {
    els.ingestEventId.value = makeEventId();
  });

  els.ingestForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const kind = els.ingestKind.value;
    const isGoal =
      kind === 'GOAL' || kind === 'PENALTY_GOAL' || kind === 'OWN_GOAL';

    const payload = {
      eventId: els.ingestEventId.value.trim(),
      source: 'web-studio',
      matchId: els.ingestMatch.value,
      minute: Number(els.ingestMinute.value),
      extra: Number(els.ingestExtra.value),
      kind,
    };

    if (isGoal) {
      payload.team = els.ingestTeam.value;
      const player = els.ingestPlayer.value.trim();
      if (player) payload.player = player;
    }

    try {
      const result = await apiFetch('/matches/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': els.ingestApiKey.value.trim(),
        },
        body: JSON.stringify(payload),
      });

      if (result.duplicate) {
        showBoxFeedback(
          els.ingestFeedback,
          `Idempotency himoyasi ishladi: "${payload.eventId}" allaqachon qayta ishlangan.`,
          'warn',
        );
      } else {
        showBoxFeedback(
          els.ingestFeedback,
          `Qabul qilindi: ${result.match.homeTeam.name} ${result.match.homeScore}:${result.match.awayScore} ${result.match.awayTeam.name} (${result.match.status}).`,
          'ok',
        );
      }

      await Promise.all([loadHealth(), loadActiveCompetitionData()]);
    } catch (err) {
      showBoxFeedback(els.ingestFeedback, `Xatolik: ${err.message}`, 'error');
    }
  });

  els.resetSeedBtn.addEventListener('click', async () => {
    try {
      await apiFetch('/matches/reset', {
        method: 'POST',
        headers: { 'x-api-key': els.ingestApiKey.value.trim() },
      });
      els.ingestEventId.value = makeEventId();
      showBoxFeedback(
        els.ingestFeedback,
        'Barcha o‘yinlar boshlang‘ich holatga qaytarildi.',
        'ok',
      );
      await Promise.all([
        loadHealth(),
        loadCompetitions(),
        loadActiveCompetitionData(),
      ]);
    } catch (err) {
      showBoxFeedback(
        els.ingestFeedback,
        `Tiklashda xatolik: ${err.message}`,
        'error',
      );
    }
  });

  els.closeDrawerBtn.addEventListener('click', closeClubDrawer);
  els.drawerBackdrop.addEventListener('click', (e) => {
    if (e.target === els.drawerBackdrop) closeClubDrawer();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeClubDrawer();
  });

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    els.themeToggleLabel.textContent = theme === 'dark' ? 'Kunduzgi' : 'Tungi';
    try {
      localStorage.setItem('superliga-theme', theme);
    } catch {
      // ignore storage errors
    }
  }

  els.themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });

  async function init() {
    try {
      const saved = localStorage.getItem('superliga-theme');
      if (saved === 'dark' || saved === 'light') applyTheme(saved);
    } catch {
      // ignore
    }

    els.ingestEventId.value = makeEventId();
    await Promise.all([loadHealth(), loadLiveSyncStatus(), loadCompetitions()]);
    await loadActiveCompetitionData();
    connectLiveStream();
  }

  init().catch((err) => {
    showErrorBanner(`Ma’lumotlarni yuklashda xatolik: ${err.message}`);
  });
})();
