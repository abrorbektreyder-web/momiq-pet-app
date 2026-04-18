# Pet Food Delivery App (MVP)

Monorepo starter for pet food delivery in Uzbekistan.  
Primary focus: `CAT` reorder + subscription.

## Included in this iteration
- `apps/web`: Next.js 14 admin/customer MVP surface.
- `apps/api`: NestJS API with pet store MVP endpoints.
- `packages/db`: Prisma schema aligned to pet-food entities.
- `infra/docker-compose.yml`: Local infrastructure services.
- `docs/architecture.md`: Architecture overview.
- `docs/roadmap.md`: Delivery roadmap.

## Monorepo Structure
```text
apps/
  web/
  api/
packages/
  db/
docs/
infra/
```

## Quick Start
1. Start local infra:
```bash
docker compose -f infra/docker-compose.yml up -d
```
2. Configure environments from examples in architecture docs.
3. Install dependencies in each app:
```bash
cd apps/web && npm install
cd ../api && npm install
```
4. Run apps:
```bash
cd apps/web && npm run dev
cd ../api && npm run start:dev
```

## API Base
- Base URL: `http://localhost:4000/api/v1`
- Swagger: `http://localhost:4000/docs`

## MVP Endpoints
- `GET /home?userId=demo-user&petType=cat`
- `GET /products?petType=cat`
- `GET /orders?userId=demo-user`
- `POST /orders`
- `POST /orders/:id/reorder`
- `PATCH /orders/:id/status`
- `GET /subscriptions?userId=demo-user`
- `POST /subscriptions`

## Current Status
- MVP vertical slice is running with in-memory business flow.
- Data model is switched to pet-food domain.
- Next steps: OTP auth, real DB persistence, Click/Payme integration, push notifications.
