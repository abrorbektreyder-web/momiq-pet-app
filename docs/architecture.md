# Architecture Blueprint

## 1) System Overview
Platform follows modular architecture:
- **Experience Layer**: Next.js web app (responsive + mobile web).
- **Core API Layer**: NestJS service handling auth, content, progress, recommendations.
- **Media Pipeline Layer**: ingestion + FFmpeg transcoding + HLS packaging workers.
- **Data Layer**: PostgreSQL (source of truth), Redis (cache/session), object storage.
- **Delivery Layer**: CDN + signed URL authorization.

## 2) Frontend (Next.js 14+)
- App Router with route groups:
  - `(public)`: landing, pricing, auth.
  - `(app)`: home bento dashboard, search, watch.
  - `(admin)`: CMS and analytics.
- State strategy:
  - **TanStack Query** for server data and caching.
  - **Zustand** for player state/UI preferences.
- UI stack:
  - Tailwind + shadcn/ui primitives.
  - Framer Motion for transitions.
  - Glassmorphism + bento grid visual language.

## 3) Backend (NestJS)
Suggested domain modules:
- `auth`: user registration/login/session/device binding.
- `users`: profile, plan, account state.
- `movies`: metadata, discovery feeds, categories.
- `media`: asset manifests, subtitles/audio track mapping.
- `progress`: continue watching, completion events.
- `search`: lexical + semantic retrieval.
- `admin`: CMS upload orchestration, moderation, analytics.
- `billing`: plans, trial, provider webhooks.

## 4) Video Pipeline
1. Admin uploads source file to object storage (direct upload).
2. API writes ingestion task into queue (Redis stream / BullMQ).
3. Worker fetches source and runs FFmpeg profile ladder:
   - 2160p (4K), 1080p, 720p, 480p.
4. HLS output generated with segmented chunks and master playlist.
5. Assets persisted in object storage; metadata saved in PostgreSQL.
6. Playback endpoint issues short-lived signed URL.

## 5) Data & Search
- PostgreSQL stores entities and relations.
- Redis stores hot cache (home feed, session, rate limit).
- Meilisearch stores searchable movie documents.
- Semantic search extension path:
  - embedding generation service;
  - vector index (Meilisearch vector mode or external vector DB);
  - hybrid retrieval + reranking.

## 6) Security
- Password hashing (Argon2/Bcrypt).
- JWT access + refresh token rotation.
- Signed playback URLs (2h default).
- DRM-ready integration points:
  - Widevine/FairPlay license service adapter abstraction.
- Input validation + RBAC + audit logs for admin operations.

## 7) DevOps
- Environments: `dev`, `staging`, `prod`.
- CI checks:
  - typecheck, lint, unit tests.
  - API contract checks.
  - migration safety validation.
- CDN edge cache strategy:
  - HLS chunks immutable cache.
  - master playlists short TTL + purge on update.
