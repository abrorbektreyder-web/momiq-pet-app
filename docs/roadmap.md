# Delivery Roadmap

## Phase 1: Foundation (current)
- Monorepo skeleton and base modules.
- PostgreSQL schema.
- Local infra stack (DB/cache/search/object storage).
- Basic responsive frontend shell.

## Phase 2: Video Ingestion
- Direct upload + admin content creation flow.
- Queue-based FFmpeg transcoding worker.
- Multi-quality HLS outputs and media asset registration.
- Playback manifest API + signed URL support.

## Phase 3: Premium UX + Player
- Bento dashboard personalization.
- Custom player with:
  - subtitles and multi-audio tracks,
  - playback speed controls,
  - keyboard shortcuts and PiP.
- Continue watching and cross-device sync.

## Phase 4: AI Search & Recommendations
- Hybrid search endpoint.
- Semantic query understanding.
- Recommendation models:
  - history-based collaborative filtering,
  - content-based fallback.

## Phase 5: Billing + Beta
- Subscription plans, free trial logic.
- Stripe/PayPal + Payme/Click adapters.
- Webhook reconciliation and entitlement updates.
- Beta rollout, observability hardening, load tests.
