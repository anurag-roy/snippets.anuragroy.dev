<div align="center">

# snippets

<img width="1672" height="941" alt="snippets" src="https://github.com/user-attachments/assets/82ad1a3a-4f30-4820-80aa-8cf9b5f828c2" />

A D1-backed snippet notebook built with Next.js, Bun, and OpenNext for Cloudflare Workers.

</div>

## Stack

- Next.js App Router on Bun
- shadcn/ui
- Cloudflare Workers via `@opennextjs/cloudflare`
- Cloudflare D1 with Drizzle schema and SQL migrations
- GFM Markdown rendering with server-side Shiki highlighting

## Routes

- `/` public snippet masonry with URL search and tag filters
- `/:slug` public snippet detail
- `/admin` protected snippet list
- `/admin/new` protected create form
- `/admin/:slug/edit` protected edit/delete form
- `/api/search` snippet search endpoint

## Local Setup

Install dependencies:

```bash
bun install
```

Create `.dev.vars` from `.dev.vars.example` and set values for your own environment:

```bash
cp .dev.vars.example .dev.vars
```

Apply local D1 migrations, then start the development server:

```bash
bun run db:migrate:local
bun run dev
```

## Database

This app expects a Cloudflare D1 database bound as `DB`. The database name in
`wrangler.jsonc` can be changed to match your own Cloudflare account.

Apply migrations locally or remotely:

```bash
bun run db:migrate:local
bun run db:migrate:remote
```

Existing Markdown files under `src/content/snippet/` are historical reference only and are not imported into D1.

## Cloudflare

`wrangler.jsonc` contains the Worker, route, environment variable, and D1 binding
shape used by the app. Before deploying from a public fork, replace any
project-specific values with your own Cloudflare Worker name, route, origin, D1
database name, and D1 database ID.

The production build intentionally uses webpack because the Turbopack server
bundle currently exceeds the Cloudflare Workers free-plan script size limit.

Build and deploy:

```bash
bun run build
bun run deploy
```

## Verification

```bash
bun run typecheck
bun run lint
bun run build
./node_modules/.bin/opennextjs-cloudflare build
```
