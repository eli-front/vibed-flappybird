# POV Flappy 3D

A retro-styled 3D Flappy Bird-inspired game built for a mini hackathon with the **St. Louis AI Coding Group**.

## What This Project Is

This is a first-person / forward-motion Flappy game with:

- low-poly arcade visuals (retro pipes, hills, clouds, fantasy garden props)
- game-over name entry and leaderboard submission
- global leaderboard backed by Cloudflare D1
- anti-abuse protections (signed run tokens, one-time run submission, rate limiting)

## Stack

- **Frontend:** React + TypeScript + Vite + React Three Fiber
- **Backend/API:** Cloudflare Worker (`worker.js`)
- **Data:** Cloudflare D1 (leaderboard), Cloudflare KV (rate limiting)
- **Package manager/runtime:** Bun

## Hackathon Build Process

This game was built iteratively in a fast “ship and tune” loop:

1. Core gameplay and camera/pipe mechanics were stabilized first.
2. Visual identity shifted toward a retro low-poly style (pipes, terrain, clouds, palette).
3. Environment and motion were tuned repeatedly to match game feel (world movement sync, sliding-window terrain).
4. Audio feedback was added for flap/score/game-over events.
5. Leaderboard system was added last with D1 + Worker routes and abuse controls.
6. UI was refined for arcade flow: optional name submit, compact/expandable leaderboard.

The goal for the event was not just to “make a game,” but to showcase rapid AI-assisted iteration from idea to deployable product.

## Local Development

Install dependencies:

```bash
bun install
```

Run frontend only:

```bash
bun run dev
```

Run Worker API only (for local `/api`):

```bash
bun run cf:api:dev
```

Run full Worker + static assets preview:

```bash
bun run cf:dev
```

Run tests:

```bash
bun run test
```

Build:

```bash
bun run build
```

## Leaderboard API (Worker)

- `POST /api/run/start`  
  Returns a signed, short-lived run token.
- `POST /api/leaderboard/submit`  
  Submits score + optional name (`ANON` fallback), one-time per run token.
- `GET /api/leaderboard?limit=25`  
  Returns top leaderboard entries.

## Security / Abuse Controls

- HMAC-signed run tokens with expiration
- run replay prevention (`used_runs` table)
- client binding (IP + UA hash)
- per-route IP rate limiting via KV
- score bounds validation and input sanitization

This is “practical anti-abuse” for a hackathon arcade leaderboard, not cryptographic proof of honest gameplay.

## Deploy to Cloudflare

1. Login:

```bash
bunx wrangler login
```

2. Set secret:

```bash
bunx wrangler secret put LEADERBOARD_HMAC_SECRET
```

3. Apply D1 migrations:

```bash
bun run cf:d1:migrate
```

4. Deploy:

```bash
bun run cf:deploy
```

5. Route Worker to your domain in `wrangler.toml` (example):

```toml
workers_dev = false

[[routes]]
pattern = "flappybird.elifront.com/*"
zone_name = "elifront.com"
```

## Notes

- `wrangler.toml` must include valid `DB` (D1) and `RATE_LIMIT_KV` bindings.
- For local Worker secrets, use `.dev.vars` (do not commit secrets).
