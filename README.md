# Zineflix — OTT Streaming Platform

A full-stack, Zineflix streaming platform. Binge shows and movies from a
32-title fictional catalogue, with profiles, watchlists, resume playback, search and a
personalised home page.

- **Frontend:** React 19 + TypeScript + Vite 7 + Tailwind CSS 4 + React Router 7
- **Backend:** Spring Boot 3.3.5 (Java 17) + Spring Security + JWT
- **Database:** Neon Lakebase Postgres

> All titles, people and artwork are fictional. Poster/backdrop art is generated in the
> browser from palette + motif data, so there are no external image dependencies.
> Playback uses open sample MP4s and falls back to a simulated **Preview mode** when a
> stream is unavailable.

---

## Project structure

```
ott(opencode)/
├── backend/                     # Spring Boot API
│   ├── pom.xml
│   └── src/main/java/com/prime/ott/
│       ├── config/              # Security, JWT filter/service, CORS
│       ├── dto/                 # Request/response records
│       ├── model/               # JPA entities
│       ├── repository/          # Spring Data JPA repositories
│       ├── seed/                # Catalogue + demo account seeding
│       ├── service/             # Auth, catalog, library, profile logic
│       └── web/                 # REST controllers
│   └── src/main/resources/application.properties
├── frontend/                    # React app
│   ├── src/components/          # Layout, Hero, rows, cards, artwork, icons
│   ├── src/pages/               # Home, Browse, Search, TitleDetail, Watch, ...
│   ├── src/state/               # Auth, Library, Toast contexts
│   ├── src/lib/                 # API client, types, formatters
│   ├── Dockerfile
│   └── nginx.conf               # Production SPA + /api reverse proxy
├── docker-compose.yml           # Production frontend/backend containers
└── README.md
```

---

## Prerequisites

- **Node.js** 20.19+ (or 22.12+) and npm
- **JDK 17+** and **Maven 3.9+**
- **Neon** database URL (`DATABASE_URL`) from your Neon project

---

## Quick start

### 1. Configure Neon

The backend uses the pooled Neon `DATABASE_URL`. Pull the linked branch values:

```bash
neon env pull
```

This writes root `.env.local`. Keep it out of source control. For local startup,
the backend reads it from the repository root.

### 2. Run the backend (port 8080)

```bash
cd backend
mvn spring-boot:run
```

On first boot the app seeds the catalogue and creates an administrator using
`ADMIN_EMAIL` and `ADMIN_PASSWORD`. Demo-account seeding is disabled by default.
Enable `OTT_DEMO_ENABLED=true` only in a local development environment.
To build a jar instead:

```bash
mvn -DskipTests package
java -jar target/ott-1.0.0.jar
```

### 3. Run the frontend (port 5173)

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**. Vite proxies `/api` to `http://localhost:8080`.

---

## Environment variables

Backend (production values should be configured using the hosting provider's secret manager):

| Variable       | Default                                         | Purpose                     |
| -------------- | ----------------------------------------------- | --------------------------- |
| `DATABASE_URL` | required                                        | Pooled Neon connection URL  |
| `JWT_SECRET`   | required                                        | Random signing key (32+ chars) |
| `ADMIN_EMAIL`  | `admin@gmail.com`                               | Admin login email           |
| `ADMIN_PASSWORD` | required                                      | Strong admin password       |
| `CORS_ORIGINS` | localhost origins                               | Comma-separated frontend origins |
| `JPA_DDL_AUTO` | `validate`                                      | Production schema validation |
| `OTT_STORAGE`  | `local`                                         | Use `s3` for Neon Object Storage |
| `OTT_STORAGE_BUCKET` | `ott-media`                                | Neon Object Storage bucket  |
| `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` | required with `OTT_STORAGE=s3` | Neon bucket credentials |
| `AWS_ENDPOINT_URL_S3` / `AWS_REGION` | required with `OTT_STORAGE=s3` | Neon bucket endpoint |
| `OTT_DEMO_ENABLED` | `false`                                      | Enable demo-account seeding only locally |
| `PORT`         | `8080`                                          | Backend HTTP port           |

Set secrets in `.env.local` for Docker Compose or through your host's secret
settings. Never commit either env file. To deploy the included Docker setup:

1. Set `DATABASE_URL`, `JWT_SECRET`, `ADMIN_PASSWORD`, and all `AWS_*` variables.
2. Set `CORS_ORIGINS` to the public frontend origin.
3. Keep `JPA_DDL_AUTO=validate` and `OTT_STORAGE=s3`.
4. Run `docker compose up --build -d`.
5. Check `https://<your-domain>/api/health`; it returns success only when Postgres is reachable.

The frontend and API are served from one origin by Nginx, so no separate
`VITE_API_BASE_URL` is needed for this Docker setup. For separate frontend and
backend hosts, build the frontend with `VITE_API_BASE_URL` set to the API origin
and configure backend CORS to allow the frontend origin.

---

## Features

- **Cinematic home page** — auto-rotating hero, Top 10 rail, browse-by-language tiles, genre shelves, membership banner.
- **Catalogue** — browse Movies / TV shows with genre filters and sort (Featured, Newest, Top rated, A-Z).
- **Search** — debounced live search across titles, genres, cast and taglines.
- **Title detail** — synopsis, cast, seasons & episodes, similar titles, watchlist, share.
- **Profiles** — "Who's watching", create/edit/delete up to 5 profiles with avatars and a Kids toggle.
- **My Stuff** — per-profile watchlist and continue-watching shelf.
- **Video player** — custom controls, seek, ±10s, volume, fullscreen, subtitles toggle, keyboard shortcuts
  (`Space/K` play, `←/→` seek, `M` mute, `F` fullscreen), auto **resume** and **next-episode**.
- **Progress tracking** — saved periodically and on exit, surfaced as resume bars everywhere.
- **JWT auth** — BCrypt passwords, stateless bearer tokens, protected library/profile endpoints.

---

## API overview

| Method | Path                                   | Auth | Description                       |
| ------ | -------------------------------------- | ---- | --------------------------------- |
| POST   | `/api/auth/register`                   | –    | Create account + default profile  |
| POST   | `/api/auth/login`                      | –    | Sign in, returns JWT + user       |
| GET    | `/api/auth/me`                         | ✓    | Current user with profiles        |
| GET    | `/api/catalog/home`                    | –    | Hero titles + home rows           |
| GET    | `/api/catalog/browse`                  | –    | Filtered/sorted catalogue (`type`, `genre`, `language`, `sort`) |
| GET    | `/api/catalog/languages`               | –    | Language list with title counts   |
| GET    | `/api/catalog/search?q=`               | –    | Search titles                     |
| GET    | `/api/catalog/genres`                  | –    | Genre list                        |
| GET    | `/api/catalog/titles/{idOrSlug}`       | –    | Title detail (+ `profileId`)      |
| GET    | `/api/catalog/titles/{idOrSlug}/similar` | –  | Related titles                    |
| GET    | `/api/profiles`                        | ✓    | List profiles                     |
| POST   | `/api/profiles`                        | ✓    | Create profile                    |
| PATCH  | `/api/profiles/{id}`                   | ✓    | Update profile                    |
| DELETE | `/api/profiles/{id}`                   | ✓    | Delete profile                    |
| GET    | `/api/library/continue`                | ✓    | Continue-watching items           |
| GET    | `/api/library/watchlist`               | ✓    | Watchlist                         |
| POST   | `/api/library/watchlist/{titleId}`     | ✓    | Toggle watchlist                  |
| GET    | `/api/library/progress`                | ✓    | Progress for a title              |
| PUT    | `/api/library/progress`                | ✓    | Save playback progress            |
| DELETE | `/api/library/progress`                | ✓    | Clear progress                    |

---

## Scripts

Frontend:

```bash
npm run dev       # dev server on :5173
npm run build     # type-check + production build
npm run preview   # preview the production build
```

Backend:

```bash
mvn spring-boot:run          # run in dev
mvn -DskipTests package      # build executable jar
java -jar target/ott-1.0.0.jar
```
