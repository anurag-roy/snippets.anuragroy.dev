<div align="center">

# snippets

<img width="1672" height="941" alt="snippets" src="https://github.com/user-attachments/assets/82ad1a3a-4f30-4820-80aa-8cf9b5f828c2" />

A D1-backed snippet notebook built with TanStack Start, Bun, and Cloudflare Workers.

</div>

## Stack

- TanStack Start + TanStack Router on Bun
- shadcn/ui
- Cloudflare Workers via `@cloudflare/vite-plugin`
- Cloudflare D1 with Drizzle schema and SQL migrations
- GFM Markdown rendering with server-side Shiki highlighting

## Routes

- `/` public snippet masonry with URL search and tag filters
- `/:slug` public snippet detail
- `/admin` protected snippet list
- `/admin/new` protected create form
- `/admin/:slug/edit` protected edit/delete form
- `/login` redirects to central auth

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

Migration `0003_snippet_body_html.sql` adds a `bodyHtml` cache column. Highlighted HTML is
written on create/update and reused on public reads so Workers stay under the free-plan
CPU budget. Existing rows backfill the first time each snippet detail page is opened.

Existing Markdown files under `src/content/snippet/` are historical reference only and are not imported into D1.

## Cloudflare

`wrangler.jsonc` contains the Worker, route, environment variable, and D1 binding
shape used by the app. Before deploying from a public fork, replace any
project-specific values with your own Cloudflare Worker name, route, origin, D1
database name, and D1 database ID.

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
```
