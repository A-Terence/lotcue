# Lotcue

MT4 forex signals → Telegram + web dashboard. Free-tier stack: Next.js, Supabase, Vercel, grammy.

## What it does

1. **MT4 EA** (`mt4/LotcueScanner.mq4`) scans pairs on a PC/VPS and POSTs signals to your API.
2. **API** stores signals in Supabase, grades TP/SL/expiry, and notifies Telegram.
3. **Web dashboard** lists live and closed signals.
4. **Telegram bot** delivers new signal alerts.

MT4 must stay online on a PC or cheap VPS — phones cannot run the scanner 24/7.

## Stack (free)

| Piece | Free option |
|-------|-------------|
| App host | [Vercel](https://vercel.com) Hobby |
| DB / Auth | [Supabase](https://supabase.com) Free |
| Bot | [Telegram BotFather](https://t.me/BotFather) |
| Scanner | Your MT4 PC or ~$5 VPS |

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
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. Put them in `.env.local`.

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

### 6. MT4 scanner

1. Copy `mt4/LotcueScanner.mq4` into `MQL4/Experts/`.
2. Compile in MetaEditor.
3. **Tools → Options → Expert Advisors**
   - Enable Automated Trading
   - Allow WebRequest for listed URL — add your API origin, e.g. `https://your-app.vercel.app` (and `http://127.0.0.1:3000` for local).
4. Attach EA to any chart.
5. Inputs:
   - `InpApiUrl` = `https://your-app.vercel.app/api/signals`
   - `InpGradeUrl` = `https://your-app.vercel.app/api/signals/grade`
   - `InpSecret` = same as `LOTCUE_SCANNER_SECRET`
   - `InpPairs` = broker symbols, comma-separated (match your Market Watch names)

Keep MT4 running. The EA scans on a timer, posts new setups, and sends mid prices for grading.

## API

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/api/health` | — | Health check |
| GET | `/api/signals` | — | List signals (`?status=open`) |
| POST | `/api/signals` | `X-Lotcue-Secret` | Create signal from EA |
| POST | `/api/signals/grade` | `X-Lotcue-Secret` | Grade open signals vs prices |
| POST | `/api/telegram/webhook` | Telegram | Bot updates |

## Strategy (v1)

- H1 close vs EMA50 = trend filter
- M15 EMA20/50 cross in trend direction = entry
- Fixed SL/TP pads (inputs) — tune before live money

This is a starter ruleset, not financial advice. Backtest and paper-trade first.

## Project layout

```
app/                 Next.js App Router UI + API
lib/                 Supabase, Telegram, signal helpers
mt4/                 LotcueScanner.mq4
supabase/schema.sql  Tables + RLS
```

## Next steps

- Expo mobile app (later)
- Auth / private dashboard
- Better strategy + risk sizing
- Multi-chat / paid channel gating
