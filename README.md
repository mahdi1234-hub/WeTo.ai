# WeTo.ai — real-time chat

Open-source, real-time team chat built with **Next.js 14** (App Router) and
**PartyKit**. Designed for quick, temporary group rooms with persistent
history, powerful filtering, search, favorites, emojis and GIFs — no vendor
lock-in, no paid APIs to chat.

<p align="center">
  <img src="public/favicon.svg" width="72" alt="WeTo.ai" />
</p>

## ✨ Features

- **Real-time chat** powered by [PartyKit](https://partykit.io) websockets. Every
  conversation is its own PartyKit room; messages are broadcast to connected
  participants instantly and persisted to the room's durable storage.
- **Email-only auth** — users sign in with a 6-digit code delivered over
  Gmail SMTP (nodemailer). No passwords, no external identity providers.
- **Chat history** with calendar day grouping (Today / Yesterday /
  This week / older) and per-message timestamps.
- **Radix UI** date-range filter (via `react-day-picker`) that works on the
  home, chats and chat-room views.
- **Fuzzy search** with [Fuse.js](https://fusejs.io) — runs 100% in the
  browser, no API key required.
- **Favorites** — star any chat to pin it to the sidebar.
- **Emoji picker** via `@emoji-mart/react`, **GIF picker** via
  `gif-picker-react` (Tenor), and icons via `lucide-react`.
- **Presence**, **typing indicators**, **copy shareable room link**, **clear
  history** — all in one screen.

## 🧱 Project layout

```
app/                 Next.js app router (routes, layouts, API routes)
components/app/      Chat UI components (Sidebar, HomeView, ChatRoom, …)
components/ui/       Primitive UI (Button, Input, Avatar, Logo)
lib/                 Auth, utils, time formatting, PartyKit helpers, types
party/               PartyKit server (chat + users parties)
partykit.json        PartyKit project config
```

## 🚀 Run locally

```bash
# 1. install
npm install

# 2. environment
cp .env.example .env.local
#   — set SMTP_USER / SMTP_PASS to your Gmail address + Google app password
#   — pick a long random AUTH_SECRET
#   — leave NEXT_PUBLIC_PARTYKIT_HOST=127.0.0.1:1999 for local dev

# 3. start PartyKit server (keeps a local sqlite for room storage)
npm run dev:party

# 4. in another terminal, start Next.js
npm run dev
```

Open <http://localhost:3000> and sign in with your email. You'll get a 6-digit
code in your inbox. Create a chat, invite another email, and open a second
browser profile/window to chat with yourself live.

## ☁️ Deploy

### 1. Deploy PartyKit

```bash
npm run deploy:party
# → https://weto-ai.<your-user>.partykit.dev
```

### 2. Deploy the Next.js app to Vercel

```bash
npx vercel --prod
```

Set these environment variables on Vercel:

| Name | Example |
|---|---|
| `SMTP_HOST` | `smtp.gmail.com` |
| `SMTP_PORT` | `465` |
| `SMTP_SECURE` | `true` |
| `SMTP_USER` | `you@gmail.com` |
| `SMTP_PASS` | Gmail app password (no spaces) |
| `SMTP_FROM` | `"WeTo.ai <you@gmail.com>"` |
| `AUTH_SECRET` | long random string |
| `NEXT_PUBLIC_PARTYKIT_HOST` | `weto-ai.<your-user>.partykit.dev` |

## 🔐 Security notes

- Gmail app passwords are only stored in environment variables. They are
  **never** committed to the repo.
- Sessions are JWTs signed with `AUTH_SECRET` and stored in an
  `HttpOnly; SameSite=Lax; Secure` cookie.
- OTPs are stored server-side in PartyKit room storage with a 10-minute TTL
  and are single-use.

## 📜 License

MIT © 2025 — built for WeTo.ai.
