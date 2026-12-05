# GenAI Sprout Learning Academy (`learning-academy`)

**Tagline:** *Learn AI. Grow Like a Sprout.*  
**Production Port:** `5023`  
**Server Code Path:** `/apps/learning-academy`  
**Server Data Path:** `/data/learning-academy`

---

## Overview

GenAI Sprout Learning Academy is a production-ready EdTech platform built with **Next.js 14 (App Router, TypeScript, Tailwind CSS)**, **PostgreSQL + Prisma ORM**, **NextAuth.js**, and an autonomous **Muse AI Agent Request Watcher** that monitors student and parent inquiries every 2 minutes.

### Core Pages & Capabilities
- **Home (`/`)**: Hero, live server stats (`20+ Apps`, `4 Databases`, `1,330 Kurals`, `16 Containers Live`), featured courses, How It Works, Home Server Story, testimonials, dynamic approved FAQs, and CTA.
- **Courses (`/courses`, `/courses/[slug]`)**: 8 seeded courses across 5 tracks (*Tamil Heritage & Thirukkural*, *AI & Video Creation*, *Databases & Data*, *Coding & Home Lab*, *Health & Fitness*) with curriculum modules, learning outcomes, and authenticated enrollment.
- **Our Apps / Live Lab (`/apps`)**: Showcases 11 live home-server apps (*Fitness Tracker, Solar Shorts Agent Studio, DataProfiler, Tamil Heritage Portal, Thirukkural Search, Content Extractor, CPU Monitor, Prompt Generator, Linux Dashboard, DB Dashboard, Timesheet Tracking*).
- **About Us (`/about`)**: From laptop -> GitHub -> dedicated Intel N95 Ubuntu Docker server (16GB RAM, 477GB NVMe); built with Claude, improved with Gemini, deployed & maintained with Muse Agent.
- **Learning Benefits (`/benefits`)**: Explains the value of guided course paths, live applications, and clear learning outcomes.
- **Ask a Question (`/contact`)**: Guest & logged-in ticket submission with automatic Ticket ID (`REQ-1001+`), confirmation screen, and priority routing.
- **Authentication (`/login`, `/signup`, `/verify-email`, `/forgot-password`)**: Bcrypt hashing, JWT sessions, simulated email verification & password reset links logged on server.
- **User Dashboard (`/dashboard`)**: Protected personal portal with *My Courses*, *My Requests* (full thread + follow-up), *Notifications*, and *Profile Settings*.
- **Admin Control Center (`/admin`)**: Protected Admin portal with KPI cards, searchable/filterable/sortable Inbox, Auto-Reply ON/OFF switch, manual Agent Watcher trigger, edit/approve/override replies, analytics charts, trending keywords, FAQ Auto-Suggestions, CSV export, and User Management.

---

## Local Development (`npm run dev`)

If PostgreSQL is already running locally on port `5432`, configure `.env` and run `npm run dev`.  
If you do **not** have a local PostgreSQL service installed (e.g., Windows workstation), this repo includes an embedded PostgreSQL wire-protocol dev server (`scripts/local-pg.mjs` powered by `@electric-sql/pglite`). Ensure `.env` uses `?schema=public&pgbouncer=true&connection_limit=1` for `db:local`:

```bash
cd apps/learning-academy
npm install

# Terminal 1: Start local embedded PostgreSQL server (persisted in ./data/pgdata)
npm run db:local

# Terminal 2: Push Prisma schema, seed courses and FAQs, and start Next.js on port 5023
npx prisma db push
npm run db:seed
npm run dev
```

For local development, set `NEXTAUTH_URL="http://127.0.0.1:5023"` in `.env` and visit
`http://127.0.0.1:5023`. For production, use `NEXTAUTH_URL="https://genaisprout.com"`.

### Accounts
No demo or default accounts are seeded. Learners create individual accounts via `/signup`. An admin can be seeded only by explicitly setting `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` in the server `.env` before running the seed; never commit those values.

---

## Ubuntu Home Server Docker Deployment (`/apps/learning-academy` & `/data/learning-academy`)

1. Prepare server directories on Ubuntu:
   ```bash
   sudo mkdir -p /apps/learning-academy /data/learning-academy/postgres /data/learning-academy/uploads
   sudo chown -R $USER:$USER /apps/learning-academy /data/learning-academy
   ```
2. Copy this project into `/apps/learning-academy`, then configure `.env`:
   ```bash
   cd /apps/learning-academy
   cp .env.example .env
   # Generate a strong NextAuth secret:
   openssl rand -base64 32
   # Edit .env and set POSTGRES_PASSWORD and NEXTAUTH_SECRET (and NEXTAUTH_URL if using a domain)
   ```
3. Build and start the PostgreSQL + Next.js stack:
   ```bash
   docker compose up -d --build
   ```
4. Verify containers and health endpoint:
   ```bash
   docker compose ps
   curl http://127.0.0.1:5023/api/health
   ```

The `learning-academy` container automatically waits for PostgreSQL, syncs the Prisma schema (`prisma db push`), runs the idempotent seed on first boot, and starts the Node 22 server with the 2-minute Muse Agent background watcher on port **5023**.
