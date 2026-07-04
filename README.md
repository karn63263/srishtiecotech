# Srishti Eco Tech — Full-Stack Website

A single Node/Express app that serves the frontend, a real API, and a SQLite
database — so it can run as one deployable service, no separate frontend
server needed.

## What changed from the old version

- **New look**: sharper dark forest-green + gold theme (the previous look, refined),
  with a working **dark/light toggle** in the top nav, persisted across visits.
- **Contact page video removed.** The stock placeholder clip is gone. In its place
  is a lightweight animated canvas visual — an orbiting "recycling loop" of
  materials (battery, e-waste, plastic, tyre, metal, paper) converging into a
  circular arrow mark. It's built with code, not a filmed/rendered AI video (this
  assistant can't generate actual video files) — but it plays automatically like
  one would, themed specifically around what the company does, and it's easy to
  swap for a real video file later (see "Swapping in a real video" below).
- **Real backend + database.** The contact form and chatbot now hit an actual
  Express API backed by SQLite (`data/srishti.db`), not a mock/demo.
- **Admin dashboard** at `/admin/` to see every contact form submission, with
  login, stats, and status tracking (New / Contacted / Closed).

## Requirements

- Node.js **22.5 or newer** (uses Node's built-in `node:sqlite` — no native
  compilation, no separate database server to install).

## Setup

```bash
cd srishti-ecotech-website
npm install
cp .env.example .env
# edit .env — at minimum set a real SESSION_SECRET and ADMIN_PASSWORD
npm run seed:admin      # creates the first admin login
npm start                # runs on http://localhost:3000
```

Open **http://localhost:3000** for the site, and
**http://localhost:3000/admin/login.html** for the admin dashboard (sign in
with the username/password you set in `.env`).

For local development with auto-restart on file changes:

```bash
npm run dev
```

## Project structure

```
public/                 the actual website (served as static files)
  index.html, about.html, services.html, contact.html
  admin/                admin login + dashboard
  assets/               style.css, script.js
server/
  server.js             Express app entry point
  db/index.js           SQLite schema + connection
  db/seed-admin.js       creates/resets the admin account
  routes/contact.js      contact form API + admin lead management
  routes/auth.js         admin login/logout/session check
  routes/chat.js         chatbot API
data/                   srishti.db lives here once the server has run once
```

## API overview

| Method | Path                          | Auth   | Purpose                         |
|--------|-------------------------------|--------|----------------------------------|
| GET    | `/api/health`                 | —      | Health check                    |
| POST   | `/api/contact`                | —      | Submit the contact form         |
| GET    | `/api/contact`                | admin  | List all leads                  |
| PATCH  | `/api/contact/:id/status`     | admin  | Update a lead's status          |
| DELETE | `/api/contact/:id`            | admin  | Delete a lead                   |
| POST   | `/api/chat`                   | —      | Chatbot message                 |
| POST   | `/api/auth/login`             | —      | Admin login                     |
| POST   | `/api/auth/logout`            | admin  | Admin logout                    |
| GET    | `/api/auth/me`                | —      | Check current session           |
| GET    | `/api/admin/stats`            | admin  | Dashboard counters               |

## Making the chatbot smarter (optional)

By default the chatbot answers from a small built-in FAQ knowledge base — no
API key needed, works offline. If you set `ANTHROPIC_API_KEY` in `.env`, it
will instead call the Claude API for more natural answers, and fall back to
the built-in FAQ if that call fails for any reason.

## Swapping in a real (AI-generated or filmed) video later

If you generate an actual video clip elsewhere (e.g. with a text-to-video
tool) and want to use it instead of the canvas animation:

1. Drop the file at `public/assets/recycling-loop.mp4`.
2. In `public/contact.html`, replace the `<div class="eco-visual-wrap">...</div>`
   block with:
   ```html
   <div class="eco-visual-wrap">
     <video autoplay muted loop playsinline style="width:100%; display:block;">
       <source src="assets/recycling-loop.mp4" type="video/mp4">
     </video>
   </div>
   ```

## Deploying

This is a normal Node app — it runs on any host that supports Node 22+
(Render, Railway, a VPS, etc.). Set real values for `SESSION_SECRET`,
`ADMIN_USERNAME`/`ADMIN_PASSWORD` (then run `npm run seed:admin` once),
and `NODE_ENV=production` before going live. The SQLite file in `data/`
is the entire database — back it up periodically.
