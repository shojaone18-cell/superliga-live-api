# Superliga 2026 — NestJS Live Football API & Editorial Web UI

O‘zbekiston Superligasi (16 klub), Pro Liga, O‘zbekiston Kubogi va xalqaro ligalar uchun real vaqtda jonli hisoblar, turnir jadvali, to‘purarlar ro‘yxati hamda tashqi jonli futbol API’lari bilan sinxronlanuvchi **NestJS + TypeScript** ilovasi.

## Asosiy imkoniyatlar

- **Turnir jadvali (`GET /standings`)**:
  - G‘alaba (`3`), durang (`1`), mag‘lubiyat (`0`), gollar nisbati (`GD`), urilgan gollar (`GF`), oxirgi 5 o‘yin formasi va OFK / quyi liga zonalari.
  - `includeLive=true` orqali jonli davom etayotgan o‘yinlarni hisobga oluvchi virtual jadval.
  - Query parameter pollution (`?competition=a&competition=b`), probel bypass (`?competition=%20%20`) va apostrof/katta-kichik harf farqlariga qarshi to‘liq himoya.
- **To‘purarlar (`GET /standings/scorers`)**:
  - `GOAL` va `PENALTY_GOAL` voqealari asosida real vaqtda hisoblanadi (`OWN_GOAL` avtogollar qoidaga ko‘ra chiqarib tashlanadi).
- **4 ta real jonli futbol API adapteri (`LiveSyncModule`)**:
  1. **TheSportsDB v1** *(kalitsiz — standart kalit `3`)*: O‘zbekiston Superligasi (`ID #4794`, 2026) o‘yinlari va hisoblari.
  2. **ESPN Public Soccer API** *(kalitsiz)*: Premier League (`eng.1`), La Liga (`esp.1`), UCL (`uefa.champions`), OFK Chempionlar Ligasi (`afc.champions`).
  3. **API-Football v3** *(`API_FOOTBALL_KEY`)*: O‘zbekiston Superligasi (`369`), Pro Liga (`370`), O‘zbekiston Kubogi (`371`) va 1000+ jonli liga.
  4. **Football-Data.org v4** *(`FOOTBALL_DATA_API_KEY`)*: Yevropa Top-5 ligalari va UCL.
- **Real vaqtda SSE oqimi (`GET /matches/stream`)**:
  - Har qanday yangi voqea (`POST /matches/events`) yoki tashqi API sinxronizatsiyasi (`POST /live-sync/refresh`) barcha ulangan brauzerlarga darhol uzatiladi.
- **Idempotency, xavfsizlik va diskda saqlash**:
  - `eventId` va takroriy `FULLTIME` bo‘yicha qat’iy idempotency himoyasi.
  - Yozish endpointlari `crypto.timingSafeEqual` asosidagi `x-api-key` / `Bearer` bilan himoyalangan.
  - `STORAGE_FILE` orqali atomik JSON saqlash, `helmet`, CORS, `ThrottlerModule` rate limiting.
- **Veb-dizayn (`public/`)**:
  - Kunduzgi / tungi mavzu, 16 klub SVG gerblari, saralanuvchi jadval, to‘purarlar ko‘rinishi, tur filtri, klub profili drawer, jonli API boshqaruv paneli va voqea yuborish studiyasi.

## Ishga tushirish

```bash
cp .env.example .env
npm install
npm run typecheck
npm test
npm run test:e2e
npm run build
npm run start:prod
```

Docker orqali:

```bash
docker build -t superliga-api .
docker run -p 3000:3000 -e INGEST_API_KEY=your-secret-key -e LIVE_SYNC_ENABLED=true superliga-api
```

## API Endpointlar

| Metod | Endpoint | Tavsif | Himoya |
| --- | --- | --- | --- |
| `GET` | `/health` | Xizmat, o‘yinlar va Live Sync holati | Ochiq |
| `GET` | `/standings?competition=Superliga&includeLive=false` | Turnir jadvali | Ochiq |
| `GET` | `/standings/scorers?competition=Superliga&limit=15` | To‘purarlar ro‘yxati | Ochiq |
| `GET` | `/matches/competitions` | Barcha turnirlar ro‘yxati | Ochiq |
| `GET` | `/matches?competition=Superliga&status=LIVE` | O‘yinlar ro‘yxati | Ochiq |
| `GET` | `/matches/stream` | Real vaqtda SSE jonli yangilanishlar | Ochiq |
| `GET` | `/live-sync/status` | Tashqi jonli API provayderlar holati | Ochiq |
| `POST` | `/live-sync/refresh` | Tashqi API’dan hozir sinxronlash | `x-api-key` |
| `POST` | `/matches` | Yangi o‘yin yaratish | `x-api-key` |
| `POST` | `/matches/events` | Jonli o‘yin voqeasini kiritish | `x-api-key` |
| `POST` | `/matches/reset` | Boshlang‘ich holatga tiklash | `x-api-key` |
