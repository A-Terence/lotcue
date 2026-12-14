# Lotcue

Forex signal desk: an MT4 scanner posts setups to this API, which stores them, grades outcomes, and alerts Telegram + a web dashboard.

The **scanner Expert Advisor is private** and is not included in this repository. The public repo is the web app, API, and database schema.

## What it does

1. A private MT4 EA on a PC/VPS POSTs signals to the API (shared secret).
2. The API stores signals in Supabase, grades TP/SL/expiry, and notifies Telegram.
3. The web dashboard lists live and closed signals.
4. A Telegram bot delivers new signal alerts.

MT4 must stay online on a PC or cheap VPS — phones cannot run the scanner 24/7.

## Stack (free)

| Piece | Free option |
|-------|-------------|
| App host | [Vercel](https://vercel.com) Hobby |
| DB / Auth | [Supabase](https://supabase.com) Free |
| Bot | [Telegram BotFather](https://t.me/BotFather) |
| Scanner | Your MT4 PC or ~$5 VPS (EA not in this repo) |

## Setup

### 1. Clone & install

```bash
cd lotcue
cp .env.example .env.local
npm install
npm run dev
```

### 2. Supabase

1. Create a project at supabase.com.
2. SQL Editor → paste `supabase/schema.sql` → Run.
3. Project Settings → API → copy:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - Publishable / anon key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Secret / service_role key → `SUPABASE_SERVICE_ROLE_KEY`
4. Put them in `.env.local`.

If new tables return “permission denied”, grant API roles access (or enable “Grant API access to new tables automatically” when creating the project):

```sql
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on all tables in schema public to anon, authenticated, service_role;
grant usage, select on all sequences in schema public to anon, authenticated, service_role;
```

### 3. Env secrets

In `.env.local`:

```env
LOTCUE_SCANNER_SECRET=long-random-string-here
TELEGRAM_BOT_TOKEN=
TELEGRAM_ALLOWLIST=123456789
TELEGRAM_WEBHOOK_SECRET=change-me-webhook-secret
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Generate a secret (PowerShell):

```powershell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }) -as [byte[]])
```

### 4. Telegram bot

1. Message @BotFather → `/newbot` → copy token → `TELEGRAM_BOT_TOKEN`.
2. Message your bot once, then open:
   `https://api.telegram.org/bot<TOKEN>/getUpdates`
   Copy your `chat.id` into `TELEGRAM_ALLOWLIST` (comma-separated if several).
3. After deploy, set webhook (optional for receiving bot commands):

```bash
curl "https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://YOUR_DOMAIN/api/telegram/webhook&secret_token=YOUR_WEBHOOK_SECRET"
```

Locally you can skip the webhook; the app still POSTs alerts when a signal is created (if token + allowlist are set).

### 5. Deploy (Vercel)

```bash
npx vercel
```

Add the same env vars in the Vercel project settings. Set `NEXT_PUBLIC_APP_URL` to your Vercel URL.

### 6. Scanner (private)

Point your private MT4 EA at the deployed API:

- `POST /api/signals` — create a signal (`X-Lotcue-Secret` header)
- `POST /api/signals/grade` — grade open signals vs mid prices (same header)

`X-Lotcue-Secret` must match `LOTCUE_SCANNER_SECRET`. Allow WebRequest for your app origin in MT4. Keep the terminal running 24/7.

This is not financial advice. Paper-trade before live money.

## API

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/api/health` | — | Health check |
| GET | `/api/signals` | — | List signals (`?status=open`) |
| POST | `/api/signals` | `X-Lotcue-Secret` | Create signal from scanner |
| POST | `/api/signals/grade` | `X-Lotcue-Secret` | Grade open signals vs prices |
| POST | `/api/telegram/webhook` | Telegram | Bot updates |

## Project layout

```
src/app/             Next.js UI + API routes
src/lib/             Supabase, Telegram, signal helpers
supabase/schema.sql  Tables + RLS
```

## Next steps

- Expo mobile app (later)
- Auth / private dashboard
- Stronger strategy + risk sizing
- Multi-chat / paid channel gating
