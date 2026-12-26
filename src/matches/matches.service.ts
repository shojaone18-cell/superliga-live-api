import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { Observable, Subject } from 'rxjs';
import { ExternalMatchSnapshot } from '../live-sync/live-sync.types';
import { CreateMatchDto } from './dto/create-match.dto';
import {
  CompetitionSummary,
  IngestResult,
  MATCHES_OPTIONS,
  MatchEvent,
  MatchEventInput,
  MatchRecord,
  MatchesServiceOptions,
  MatchStatus,
  MatchStreamUpdate,
  TeamInfo,
  TeamSide,
} from './matches.types';
import { createFullSeed, createMinimalSeed, TEAMS } from './seed-data';

interface PersistedState {
  version: 1;
  savedAt: string;
  matches: MatchRecord[];
  seenEventIds: string[];
}

@Injectable()
export class MatchesService {
  private readonly logger = new Logger(MatchesService.name);
  private readonly matchesById = new Map<string, MatchRecord>();
  private readonly seenEventIds = new Set<string>();
  private readonly updates$ = new Subject<MatchStreamUpdate>();
  private readonly seedMode: 'minimal' | 'full';
  private readonly storageFile?: string;

  constructor(
    @Optional()
    @Inject(MATCHES_OPTIONS)
    options?: MatchesServiceOptions,
  ) {
    this.seedMode = options?.seedMode ?? 'minimal';
    this.storageFile = options?.storageFile?.trim() || undefined;

    if (!this.tryLoadFromDisk()) {
      this.loadSeed(this.seedMode);
    }
  }

  static normalizeCompetitionKey(value: string): string {
    return value
      .replace(/[\u2018\u2019\u02BB\u02BC\u0060\u00B4]/g, "'")
      .trim()
      .replace(/\s+/g, ' ')
      .toLowerCase();
  }

  private cloneMatch(match: MatchRecord): MatchRecord {
    return {
      ...match,
      homeTeam: { ...match.homeTeam },
      awayTeam: { ...match.awayTeam },
      events: match.events.map((event) => ({ ...event })),
    };
  }

  private loadSeed(mode: 'minimal' | 'full'): void {
    this.matchesById.clear();
    this.seenEventIds.clear();

    const seed = mode === 'full' ? createFullSeed() : createMinimalSeed();
    for (const match of seed) {
      const cloned = this.cloneMatch(match);
      this.matchesById.set(cloned.id, cloned);
      for (const ev of cloned.events) {
        this.seenEventIds.add(ev.eventId);
      }
    }
  }

  private tryLoadFromDisk(): boolean {
    if (!this.storageFile || !fs.existsSync(this.storageFile)) {
      return false;
    }

    try {
      const raw = fs.readFileSync(this.storageFile, 'utf8');
      const parsed = JSON.parse(raw) as PersistedState;
      if (!Array.isArray(parsed.matches) || parsed.matches.length === 0) {
        return false;
      }

      this.matchesById.clear();
      this.seenEventIds.clear();

      for (const match of parsed.matches) {
        const cloned = this.cloneMatch(match);
        this.matchesById.set(cloned.id, cloned);
        for (const ev of cloned.events) {
          this.seenEventIds.add(ev.eventId);
        }
      }

      if (Array.isArray(parsed.seenEventIds)) {
        for (const id of parsed.seenEventIds) {
          this.seenEventIds.add(id);
        }
      }

      this.logger.log(
        `Saqlangan holat yuklandi: ${this.matchesById.size} ta o‘yin (${this.storageFile})`,
      );
      return true;
    } catch (error) {
      this.logger.warn(
        `Saqlangan faylni o‘qishda xatolik (${this.storageFile}), boshlang‘ich ma’lumotlar yuklanadi: ${String(error)}`,
      );
      return false;
    }
  }

  private persistToDisk(): void {
    if (!this.storageFile) {
      return;
    }

    try {
      const dir = path.dirname(this.storageFile);
      fs.mkdirSync(dir, { recursive: true });
      const payload: PersistedState = {
        version: 1,
        savedAt: new Date().toISOString(),
        matches: Array.from(this.matchesById.values()),
        seenEventIds: Array.from(this.seenEventIds.values()),
      };
      const tmpFile = `${this.storageFile}.tmp`;
      fs.writeFileSync(tmpFile, JSON.stringify(payload, null, 2), 'utf8');
      fs.renameSync(tmpFile, this.storageFile);
    } catch (error) {
      this.logger.error(`Holatni diskka saqlab bo‘lmadi: ${String(error)}`);
    }
  }

  listTeams(): TeamInfo[] {
    return Object.values(TEAMS).map((team) => ({ ...team }));
  }

  listCompetitions(): CompetitionSummary[] {
    const grouped = new Map<
      string,
      {
        name: string;
        season: string;
        teams: Set<string>;
        totalMatches: number;
        finishedMatches: number;
        liveMatches: number;
        scheduledMatches: number;
      }
    >();

    for (const match of this.matchesById.values()) {
      const key = `${MatchesService.normalizeCompetitionKey(match.competition)}::${match.season}`;
      let entry = grouped.get(key);
      if (!entry) {
        entry = {
          name: match.competition,
          season: match.season,
          teams: new Set<string>(),
          totalMatches: 0,
          finishedMatches: 0,
          liveMatches: 0,
          scheduledMatches: 0,
        };
        grouped.set(key, entry);
      }
      entry.teams.add(match.homeTeam.id);
      entry.teams.add(match.awayTeam.id);
      entry.totalMatches += 1;
      if (match.status === 'FINISHED') entry.finishedMatches += 1;
      if (match.status === 'LIVE' || match.status === 'HALFTIME') {
        entry.liveMatches += 1;
      }
      if (match.status === 'SCHEDULED') entry.scheduledMatches += 1;
    }

    return Array.from(grouped.values()).map((entry) => ({
      name: entry.name,
      season: entry.season,
      teamsCount: entry.teams.size,
      totalMatches: entry.totalMatches,
      finishedMatches: entry.finishedMatches,
      liveMatches: entry.liveMatches,
      scheduledMatches: entry.scheduledMatches,
    }));
  }

  listMatches(filters?: {
    competition?: string;
    season?: string;
    status?: MatchStatus;
    teamId?: string;
  }): MatchRecord[] {
    const compKey = filters?.competition
      ? MatchesService.normalizeCompetitionKey(filters.competition)
      : undefined;
    const season = filters?.season?.trim() || undefined;
    const status = filters?.status;
    const teamId = filters?.teamId?.trim().toLowerCase() || undefined;

    return Array.from(this.matchesById.values())
      .filter((match) => {
        if (
          compKey &&
          MatchesService.normalizeCompetitionKey(match.competition) !== compKey
        ) {
          return false;
        }
        if (season && match.season !== season) {
          return false;
        }
        if (status && match.status !== status) {
          return false;
        }
        if (
          teamId &&
          match.homeTeam.id.toLowerCase() !== teamId &&
          match.awayTeam.id.toLowerCase() !== teamId
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const timeDiff =
          new Date(a.kickoffAt).getTime() - new Date(b.kickoffAt).getTime();
        if (timeDiff !== 0) return timeDiff;
        if (a.round !== b.round) return a.round - b.round;
        return a.id.localeCompare(b.id);
      })
      .map((match) => this.cloneMatch(match));
  }

  getByCompetition(competition: string, season?: string): MatchRecord[] {
    return this.listMatches({ competition, season });
  }

  findById(matchId: string): MatchRecord {
    const match = this.matchesById.get(matchId);
    if (!match) {
      throw new NotFoundException(`O‘yin topilmadi: ${matchId}`);
    }
    return this.cloneMatch(match);
  }

  createMatch(dto: CreateMatchDto): MatchRecord {
    const id = dto.id.trim();
    if (this.matchesById.has(id)) {
      throw new ConflictException(`Bunday matchId allaqachon mavjud: ${id}`);
    }

    const homeKey = dto.homeTeamId.trim().toLowerCase();
    const awayKey = dto.awayTeamId.trim().toLowerCase();
    if (homeKey === awayKey) {
      throw new BadRequestException('Mezbon va mehmon jamoalar bir xil bo‘la olmaydi');
    }

    const homeTeam = TEAMS[homeKey];
    const awayTeam = TEAMS[awayKey];
    if (!homeTeam) {
      throw new BadRequestException(`Noma’lum mezbon jamoa: ${dto.homeTeamId}`);
    }
    if (!awayTeam) {
      throw new BadRequestException(`Noma’lum mehmon jamoa: ${dto.awayTeamId}`);
    }

    const record: MatchRecord = {
      id,
      competition: dto.competition.trim(),
      season: dto.season?.trim() || '2026',
      round: dto.round,
      kickoffAt: dto.kickoffAt,
      stadium: dto.stadium?.trim() || `${homeTeam.city} stadioni`,
      homeTeam: { ...homeTeam },
      awayTeam: { ...awayTeam },
      homeScore: 0,
      awayScore: 0,
      status: 'SCHEDULED',
      minute: 0,
      extra: 0,
      events: [],
    };

    this.matchesById.set(record.id, record);
    this.persistToDisk();
    this.emitUpdate({
      type: 'match_created',
      competition: record.competition,
      matchId: record.id,
    });
    return this.cloneMatch(record);
  }

  getUpdatesStream(): Observable<MatchStreamUpdate> {
    return this.updates$.asObservable();
  }

  private emitUpdate(
    update: Omit<MatchStreamUpdate, 'timestamp'>,
  ): void {
    this.updates$.next({
      ...update,
      timestamp: new Date().toISOString(),
    });
  }

  upsertExternalMatches(snapshots: ExternalMatchSnapshot[]): number {
    if (!Array.isArray(snapshots) || snapshots.length === 0) {
      return 0;
    }

    let upserted = 0;
    let lastProvider: string | undefined;

    for (const snap of snapshots) {
      const existing = this.matchesById.get(snap.id);
      const mergedEvents: MatchEvent[] = existing
        ? existing.events.map((e) => ({ ...e }))
        : [];

      if (Array.isArray(snap.events)) {
        for (const incoming of snap.events) {
          if (!incoming.eventId || this.seenEventIds.has(incoming.eventId)) {
            continue;
          }
          mergedEvents.push({
            ...incoming,
            recordedAt: new Date().toISOString(),
          });
          this.seenEventIds.add(incoming.eventId);
        }
      }

      const record: MatchRecord = {
        id: snap.id,
        competition: snap.competition,
        season: snap.season,
        round: snap.round,
        kickoffAt: snap.kickoffAt,
        stadium: snap.stadium,
        homeTeam: { ...snap.homeTeam },
        awayTeam: { ...snap.awayTeam },
        homeScore: snap.homeScore,
        awayScore: snap.awayScore,
        status: snap.status,
        minute: snap.minute,
        extra: snap.extra,
        events: mergedEvents,
        sourceProvider: snap.provider,
      };

      this.matchesById.set(record.id, record);
      upserted += 1;
      lastProvider = snap.provider;
    }

    if (upserted > 0) {
      this.persistToDisk();
      this.emitUpdate({
        type: 'external_sync',
        provider: lastProvider,
        count: upserted,
      });
    }

    return upserted;
  }

  private resolveTeamSide(match: MatchRecord, event: MatchEventInput): TeamSide {
    if (event.team === 'home' || event.team === 'away') {
      return event.team;
    }
    if (event.teamId) {
      const normalized = event.teamId.trim().toLowerCase();
      if (match.homeTeam.id.toLowerCase() === normalized) return 'home';
      if (match.awayTeam.id.toLowerCase() === normalized) return 'away';
    }
    throw new BadRequestException(
      'Gol voqeasi uchun to‘g‘ri team ("home"|"away") yoki teamId ko‘rsatilishi kerak',
    );
  }

  ingest(event: MatchEventInput): IngestResult {
    const eventId = event.eventId?.trim();
    const matchId = event.matchId?.trim();
    if (!eventId) {
      throw new BadRequestException('eventId bo‘sh bo‘lmasligi kerak');
    }
    if (!matchId) {
      throw new BadRequestException('matchId bo‘sh bo‘lmasligi kerak');
    }
    if (
      !Number.isInteger(event.minute) ||
      event.minute < 0 ||
      event.minute > 130
    ) {
      throw new BadRequestException('minute 0 dan 130 gacha butun son bo‘lishi kerak');
    }
    if (
      !Number.isInteger(event.extra) ||
      event.extra < 0 ||
      event.extra > 30
    ) {
      throw new BadRequestException('extra 0 dan 30 gacha butun son bo‘lishi kerak');
    }

    const match = this.matchesById.get(matchId);
    if (!match) {
      throw new NotFoundException(`O‘yin topilmadi: ${matchId}`);
    }

    // Strict idempotency by eventId
    if (this.seenEventIds.has(eventId)) {
      return {
        accepted: false,
        duplicate: true,
        match: this.cloneMatch(match),
      };
    }

    // Idempotent guard against duplicate FULLTIME from multiple feeds
    if (match.status === 'FINISHED') {
      if (event.kind === 'FULLTIME') {
        this.seenEventIds.add(eventId);
        this.persistToDisk();
        return {
          accepted: false,
          duplicate: true,
          match: this.cloneMatch(match),
        };
      }
      throw new ConflictException(
        `Yakunlangan o‘yinga (${matchId}) yangi "${event.kind}" voqeasini qo‘shib bo‘lmaydi`,
      );
    }

    if (match.status === 'CANCELLED') {
      throw new ConflictException(
        `Bekor qilingan o‘yinga (${matchId}) voqea qo‘shib bo‘lmaydi`,
      );
    }

    let resolvedSide: TeamSide | undefined;

    switch (event.kind) {
      case 'KICKOFF':
        match.status = 'LIVE';
        break;
      case 'HALFTIME':
        match.status = 'HALFTIME';
        break;
      case 'FULLTIME':
        match.status = 'FINISHED';
        break;
      case 'POSTPONED':
        match.status = 'POSTPONED';
        break;
      case 'CANCELLED':
        match.status = 'CANCELLED';
        break;
      case 'GOAL':
      case 'PENALTY_GOAL': {
        resolvedSide = this.resolveTeamSide(match, event);
        if (resolvedSide === 'home') {
          match.homeScore += 1;
        } else {
          match.awayScore += 1;
        }
        if (match.status === 'SCHEDULED' || match.status === 'HALFTIME') {
          match.status = 'LIVE';
        }
        break;
      }
      case 'OWN_GOAL': {
        resolvedSide = this.resolveTeamSide(match, event);
        // Avtogol raqib foydasiga yoziladi
        if (resolvedSide === 'home') {
          match.awayScore += 1;
        } else {
          match.homeScore += 1;
        }
        if (match.status === 'SCHEDULED' || match.status === 'HALFTIME') {
          match.status = 'LIVE';
        }
        break;
      }
      default:
        throw new BadRequestException(`Qo‘llab-quvvatlanmaydigan voqea turi: ${String(event.kind)}`);
    }

    if (
      event.minute > match.minute ||
      (event.minute === match.minute && event.extra > match.extra)
    ) {
      match.minute = event.minute;
      match.extra = event.extra;
    }

    const recordedEvent: MatchEvent = {
      ...event,
      eventId,
      matchId,
      team: resolvedSide ?? event.team,
      recordedAt: new Date().toISOString(),
    };

    match.events.push(recordedEvent);
    this.seenEventIds.add(eventId);
    this.persistToDisk();
    this.emitUpdate({
      type: 'event',
      competition: match.competition,
      matchId: match.id,
    });

    return {
      accepted: true,
      duplicate: false,
      match: this.cloneMatch(match),
    };
  }

  resetToSeed(): { matchesCount: number; seedMode: 'minimal' | 'full' } {
    this.loadSeed(this.seedMode);
    this.persistToDisk();
    this.emitUpdate({ type: 'reset', count: this.matchesById.size });
    return {
      matchesCount: this.matchesById.size,
      seedMode: this.seedMode,
    };
  }

  getHealthStats() {
    const matches = Array.from(this.matchesById.values());
    return {
      persistence: this.storageFile ? 'file' : 'memory',
      seedMode: this.seedMode,
      stats: {
        competitions: this.listCompetitions().length,
        matches: matches.length,
        finishedMatches: matches.filter((m) => m.status === 'FINISHED').length,
        liveMatches: matches.filter(
          (m) => m.status === 'LIVE' || m.status === 'HALFTIME',
        ).length,
        eventsProcessed: this.seenEventIds.size,
      },
    };
  }
}
