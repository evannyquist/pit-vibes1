# Pit Vibes Monorepo (Day 1)

## Quick start
1. `cp .env.example .env` and fill RPC + keys (never commit real keys).
2. `pnpm i`
3. In one terminal: `pnpm -C apps/worker dev`
4. In another: `pnpm -C apps/web dev`

The UI (localhost:3000) has a **Flatten** button that proxies to the worker control endpoint (localhost:4000).