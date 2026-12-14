# Zineflix OTT Platform

Zineflix is a full-stack streaming application. Its React web client provides
catalogue discovery, profiles, watchlists, playback progress, and an admin
console. A Spring Boot REST API handles authentication, catalogue and library
operations, persistence, uploads, and media delivery.

## At a glance

| Area | Technology | Location |
| --- | --- | --- |
| Web client | React 19, React Router 7, Vite 7, Tailwind CSS 4, JavaScript/JSX | `frontend/` |
| API | Java 17, Spring Boot 3.3, Spring MVC, Spring Security, Spring Data JPA | `backend/` |
| Database | PostgreSQL, configured for Neon | External database via `DATABASE_URL` |
| Media storage | Local filesystem or S3-compatible Neon Object Storage | `backend/` |
| Container deployment | Docker Compose, Nginx | Root `docker-compose.yml`, each app's `Dockerfile` |

The database and media bucket are external services; Compose does not start a
database container. The application stores media binaries in storage and media
URLs/metadata in the database.

## How the application fits together

1. The browser loads the React single-page app and uses React Router to render
   the requested page.
2. The frontend API clients in `frontend/src/lib/` send HTTP requests to `/api`.
   The auth and library contexts keep user/session and library state available
   across pages.
3. During local development, Vite forwards `/api` requests to the backend at
   `http://localhost:8080` (unless `VITE_API_BASE_URL` is set). In the
   container deployment, Nginx serves the built frontend, forwards `/api/` to
   `BACKEND_URL`, and falls back to `index.html` for client-side routes.
4. Spring MVC controllers validate and route requests into services.
   Repositories use JPA to read and write PostgreSQL data. Spring Security
   validates JWT bearer tokens for protected operations.
5. Uploads are stored either under the configured local upload directory or in
   an S3-compatible bucket. The `/api/media/...` streaming endpoint is enabled
   when `OTT_STORAGE=s3`.

## Complete source layout

```text
ott/
├── README.md
├── docker-compose.yml                 # Production-oriented frontend/backend services
├── neon.ts                            # Neon project configuration (bucket and branch policy)
├── package.json                       # Root Neon tooling dependencies; not the frontend package
├── package-lock.json
├── .neon                              # Local Neon project metadata (ignored by Git)
├── .env.local                         # Local environment settings/secrets (ignored by Git)
├── frontend/
│   ├── Dockerfile                     # Vite build followed by Nginx runtime image
│   ├── nginx.conf                     # SPA fallback and configurable /api reverse proxy
│   ├── index.html                     # Browser document and React mount point
│   ├── package.json                   # Frontend dependencies and npm scripts
│   ├── package-lock.json
│   ├── vite.config.js                 # Vite plugins, dev port, and backend proxy
│   └── src/
│       ├── main.jsx                   # React entry point
│       ├── App.jsx                    # Providers and application routes
│       ├── index.css                  # Global styles and Tailwind entry
│       ├── components/                # Shared UI
│       │   ├── Artwork.jsx            # Generated/selected title artwork
│       │   ├── Avatar.jsx              # Profile avatars
│       │   ├── ContinueRow.jsx         # Continue-watching row
│       │   ├── Feedback.jsx            # Feedback UI
│       │   ├── Hero.jsx                # Featured title hero
│       │   ├── LanguageShelf.jsx       # Language-based catalogue shelf
│       │   ├── Layout.jsx               # Main app navigation and page shell
│       │   ├── Logo.jsx                # Brand logo
│       │   ├── RowShelf.jsx             # Reusable horizontal title shelf
│       │   ├── SportsCategoryCarousel.jsx
│       │   ├── SportsShelf.jsx
│       │   ├── TitleCard.jsx            # Reusable title card
│       │   └── icons.jsx                # Shared icon components
│       ├── lib/                        # API clients and reusable data helpers
│       │   ├── adminApi.js              # Admin API client and multipart uploads
│       │   ├── api.js                   # User API client and JWT token handling
│       │   ├── apiBase.js               # API URL construction
│       │   ├── format.js                # Display formatting helpers
│       │   ├── images.js                # Image/artwork helpers
│       │   └── sports.js                # Sports data/helpers
│       ├── pages/                      # Route-level screens
│       │   ├── Account.jsx
│       │   ├── Admin.jsx                # Admin route entry
│       │   ├── Auth.jsx                 # Sign-in and sign-up
│       │   ├── Browse.jsx
│       │   ├── Categories.jsx
│       │   ├── Games.jsx
│       │   ├── Home.jsx
│       │   ├── LiveTv.jsx
│       │   ├── MyStuff.jsx              # Watchlist and continue watching
│       │   ├── Profiles.jsx
│       │   ├── Search.jsx
│       │   ├── Sports.jsx
│       │   ├── TitleDetail.jsx
│       │   ├── Watch.jsx                # Player and playback progress
│       │   ├── Wildlife.jsx
│       │   └── admin/                   # Admin console screens and helpers
│       │       ├── AdminApp.jsx
│       │       ├── AdminLogin.jsx
│       │       ├── ContentForm.jsx
│       │       ├── ContentList.jsx
│       │       ├── ContentPreview.jsx
│       │       ├── Dashboard.jsx
│       │       ├── EpisodeEditor.jsx
│       │       ├── MediaUpload.jsx
│       │       ├── UsersDashboard.jsx
│       │       ├── adminUtils.js
│       │       ├── contentTypes.js
│       │       └── ui.jsx
│       └── state/                      # Shared React state providers
│           ├── AuthContext.jsx
│           ├── LibraryContext.jsx
│           └── ToastContext.jsx
└── backend/
    ├── Dockerfile                      # Maven build and Java runtime image
    ├── pom.xml                         # Maven dependencies and build configuration
    └── src/
        └── main/
            ├── java/com/prime/ott/
            │   ├── OttApplication.java # Spring Boot entry point
            │   ├── config/             # Security, JWT, media, Neon, and S3 setup
            │   │   ├── JwtAuthFilter.java
            │   │   ├── JwtService.java
            │   │   ├── MediaConfig.java
            │   │   ├── NeonDataSourceConfig.java
            │   │   ├── NeonObjectStorageConfig.java
            │   │   └── SecurityConfig.java
            │   ├── dto/                # API request and response data types
            │   │   ├── AdminDtos.java
            │   │   ├── AuthDtos.java
            │   │   ├── CatalogDtos.java
            │   │   ├── LibraryDtos.java
            │   │   └── UploadDtos.java
            │   ├── model/              # JPA entities
            │   │   ├── Episode.java
            │   │   ├── Profile.java
            │   │   ├── Progress.java
            │   │   ├── Title.java
            │   │   ├── User.java
            │   │   └── WatchlistItem.java
            │   ├── repository/         # Spring Data repositories
            │   │   ├── ProgressRepository.java
            │   │   ├── TitleRepository.java
            │   │   ├── UserRepository.java
            │   │   └── WatchlistRepository.java
            │   ├── seed/               # Startup seeders and data migrations
            │   │   ├── AdminSeeder.java
            │   │   ├── BrandMigration.java
            │   │   ├── DataSeeder.java
            │   │   ├── DemoAccountSeeder.java
            │   │   ├── LanguageMigration.java
            │   │   ├── SportsSeeder.java
            │   │   └── TitleLanguages.java
            │   ├── service/            # Business logic and storage operations
            │   │   ├── AdminService.java
            │   │   ├── AuthService.java
            │   │   ├── CatalogMapper.java
            │   │   ├── CatalogService.java
            │   │   ├── LibraryService.java
            │   │   ├── ProfileService.java
            │   │   └── UploadService.java
            │   └── web/                # REST controllers and API error handling
            │       ├── AdminController.java
            │       ├── AdminUploadController.java
            │       ├── ApiException.java
            │       ├── AuthController.java
            │       ├── CatalogController.java
            │       ├── GlobalExceptionHandler.java
            │       ├── HealthController.java
            │       ├── LibraryController.java
            │       ├── MediaController.java
            │       └── ProfileController.java
            └── resources/
                └── application.properties # Spring configuration and env bindings
```

Generated build output (such as `frontend/node_modules`, `frontend/dist`, and
`backend/target`) is not application source and is not included in the tree.

## Prerequisites

- Node.js 20.19+ or 22.12+, with npm
- JDK 17+
- Maven 3.9+
- A reachable PostgreSQL database; the project is configured for Neon
- Docker and Docker Compose for container deployment

## Local development

### 1. Configure the backend

Set the required backend environment variables in the process environment or
in a root `.env.local` file. Spring imports that file when the backend runs from
`backend/`. Keep credentials private; `.env.local` is ignored by Git.

Example shape (replace every placeholder; do not commit real credentials):

```dotenv
DATABASE_URL=postgresql://<user>:<password>@<host>/<database>?sslmode=require
JWT_SECRET=<long-random-secret>
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=<strong-unique-password>
CORS_ORIGINS=http://localhost:5173
JPA_DDL_AUTO=validate
OTT_STORAGE=local
OTT_UPLOAD_DIR=uploads
OTT_DEMO_ENABLED=false
```

`DATABASE_URL` must be a PostgreSQL connection URL with credentials. With
`JPA_DDL_AUTO=validate` (the default), Hibernate validates the existing schema;
it does not create missing tables. The backend also runs its configured
startup seeders/migrations. Set the admin credentials explicitly: the
application configuration contains a development fallback password, which
must not be used in a deployed environment. The configured admin account is
ensured on backend startup.

### 2. Start the backend

```sh
cd backend
mvn spring-boot:run
```

The API listens on port `8080` by default. To build and run the executable jar:

```sh
mvn -DskipTests package
java -jar target/ott-1.0.0.jar
```

The demo account and demo library data are disabled by default. For local
development only, set `OTT_DEMO_ENABLED=true`; the demo seeder uses the
credentials defined in `backend/src/main/java/com/prime/ott/seed/DemoAccountSeeder.java`.

### 3. Start the frontend

In another terminal:

```sh
cd frontend
npm ci
npm run dev
```

Open <http://localhost:5173>. Vite proxies `/api` to
<http://localhost:8080>. The frontend has no separate type-check or test npm
script; `npm run build` runs the Vite production build.

## Environment reference

### Backend

| Variable | Default | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Required | PostgreSQL/Neon connection URL |
| `JWT_SECRET` | Required | Secret used to sign JWTs; configure a strong random value |
| `ADMIN_EMAIL` | `admin@gmail.com` | Email for the seeded administrator |
| `ADMIN_PASSWORD` | `admin123` in application configuration | Admin password; always override outside local development |
| `CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173,https://ott-1-xing.onrender.com` | Comma-separated allowed browser origins |
| `JPA_DDL_AUTO` | `validate` | Hibernate schema behavior |
| `PORT` | `8080` | HTTP port |
| `OTT_STORAGE` | `local` | Upload storage mode: `local` or `s3` |
| `OTT_UPLOAD_DIR` | `uploads` | Root directory for local uploads |
| `OTT_STORAGE_BUCKET` | `ott-media` | S3-compatible bucket name |
| `OTT_DEMO_ENABLED` | `false` | Enables demo-account/library seeding; local development only |
| `AWS_ENDPOINT_URL_S3` | Required for `s3` | S3-compatible endpoint |
| `AWS_REGION` | Required for `s3` | Storage region |
| `AWS_ACCESS_KEY_ID` | Required for `s3` | Storage access key |
| `AWS_SECRET_ACCESS_KEY` | Required for `s3` | Storage secret key |

The backend allows uploads up to 2 GB at the servlet/container request layer;
per-kind upload limits and accepted file extensions are enforced by
`UploadService`.

### Frontend

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Empty string | Optional API origin/prefix. Leave empty for the Vite proxy or same-origin Nginx setup. |
| `BACKEND_URL` | `https://ott-tix0.onrender.com` in the frontend image | Nginx API upstream used by the frontend container. Set to `http://backend:8080` when using the included Docker Compose setup. |

Vite environment variables are compiled into the frontend build. For a
separately hosted frontend and API, set `VITE_API_BASE_URL` to the API origin
at build time and set backend `CORS_ORIGINS` to the frontend origin.

## Docker deployment

The root `docker-compose.yml` builds the Spring Boot and frontend images. The
frontend is published on host port `80`; its Nginx config proxies `/api/` to
`BACKEND_URL`. Compose sets this to `http://backend:8080` so it resolves to the
backend service on the Compose network. When deploying the frontend container
separately on Render, the image defaults to the deployed backend URL shown
above; override `BACKEND_URL` in the Render service environment if that URL
changes. Compose expects a root `.env.local` file and does not publish the
backend port directly.

The Compose configuration selects `OTT_STORAGE=s3`, so supply all required
database, JWT, admin, and S3-compatible storage credentials in `.env.local`
(or the deployment environment). The `OTT_STORAGE` and bucket values in the
Compose service configuration override values from the env file.

```sh
docker compose up --build -d
docker compose logs -f backend
```

Check backend/database connectivity at
<http://localhost/api/health>. The endpoint runs a database query and returns
healthy only when PostgreSQL is reachable. Configure `CORS_ORIGINS` to the
public frontend origin. For the current Render deployment, set the backend
service's `CORS_ORIGINS` environment variable to
`https://ott-1-xing.onrender.com` (without a trailing slash). An environment
variable overrides the application default, so an existing value must be
updated there as well. Restart/redeploy the backend after changing it.

### Home Theatre share links

Home Theatre invite links are generated in the browser from
`window.location.origin` (`frontend/src/lib/homeTheatre.js`), so they always
use the URL the app was opened with:

- Local dev: `http://localhost:5173/home-theatre/<CODE>`
- Deployed: `https://<frontend-service>.onrender.com/home-theatre/<CODE>`

No environment variable or code change is needed for this. Two things must
work on the deployed host for the link to actually join a room:

- The frontend must proxy WebSocket upgrades for
  `/api/home-theatre/ws/room` to the backend. The bundled
  `frontend/nginx.conf` does this. On a Render static site, API and WebSocket
  requests go directly to `VITE_API_BASE_URL`, so set that at build time.
- If the frontend is a static site rather than the Nginx container, add a
  rewrite so `/home-theatre/*` serves `index.html` (the Nginx container already
  falls back to `index.html`).

## Frontend routes

| Route | Screen |
| --- | --- |
| `/` | Redirects to `/home` |
| `/home` | Home and featured catalogue |
| `/movies`, `/tv`, `/browse` | Catalogue browsing |
| `/sports`, `/games`, `/live-tv`, `/wildlife` | Category experiences |
| `/search` | Search |
| `/categories` | Categories |
| `/title/:slug` | Title details |
| `/watch/:slug` | Playback |
| `/my-stuff` | Personal library |
| `/profiles` | Profile selection/management |
| `/account` | Account |
| `/signin`, `/signup` | Authentication |
| `/admin/*` | Admin console |

## REST API

All API paths are under `/api`. User and admin clients store bearer tokens in
browser local storage and attach them to their respective API requests.

### Authentication and profiles

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a user |
| `POST` | `/api/auth/login` | Public | Sign in and receive an auth response |
| `GET` | `/api/auth/me` | User token expected | Read the current user |
| `GET` | `/api/profiles` | User JWT | List profiles for the signed-in user |
| `POST` | `/api/profiles` | User JWT | Create a profile |
| `PATCH` | `/api/profiles/{profileId}` | User JWT | Update a profile |
| `DELETE` | `/api/profiles/{profileId}` | User JWT | Delete a profile |

### Catalogue

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/catalog/home` | Public | Featured titles and home rows; optional `kids` |
| `GET` | `/api/catalog/browse` | Public | Filter titles by `type`, `genre`, `language`, `year`, `contentType`, and `kids`; pagination via `page` and `size`; ordering via `sort` |
| `GET` | `/api/catalog/search?q=` | Public | Search; optional `type`, `limit`, and `kids` |
| `GET` | `/api/catalog/genres` | Public | List genres; optional `kids` |
| `GET` | `/api/catalog/years` | Public | List years; optional `type` and `kids` |
| `GET` | `/api/catalog/languages` | Public | List languages; optional `kids` |
| `GET` | `/api/catalog/titles/{idOrSlug}` | Public | Get title details; optional `profileId` |
| `GET` | `/api/catalog/titles/{idOrSlug}/similar` | Public | Get similar titles; optional `limit` and `kids` |
| `POST` | `/api/catalog/titles/{idOrSlug}/view` | Public | Register a title view |

### Library and playback progress

Library requests are authenticated with a user JWT and scoped to the supplied
`profileId`.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/library/continue?profileId=...` | Continue-watching titles |
| `GET` | `/api/library/watchlist?profileId=...` | Get a profile's watchlist |
| `POST` | `/api/library/watchlist/{titleId}?profileId=...` | Toggle a title in the watchlist |
| `GET` | `/api/library/progress?profileId=...&titleId=...` | Get playback progress |
| `PUT` | `/api/library/progress` | Save playback progress |
| `DELETE` | `/api/library/progress?profileId=...&titleId=...` | Clear playback progress |

### Admin, uploads, and health

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/admin/login` | Public | Sign in as an administrator |
| `GET` | `/api/admin/titles` | Admin JWT | List titles |
| `GET` | `/api/admin/titles/{idOrSlug}` | Admin JWT | Get a title for editing |
| `POST` | `/api/admin/titles` | Admin JWT | Create a title |
| `PUT` | `/api/admin/titles/{idOrSlug}` | Admin JWT | Replace/update a title |
| `PATCH` | `/api/admin/titles/{idOrSlug}/status` | Admin JWT | Change publication status/schedule |
| `DELETE` | `/api/admin/titles/{idOrSlug}` | Admin JWT | Delete a title |
| `GET` | `/api/admin/users` | Admin JWT | List user summaries |
| `POST` | `/api/admin/uploads` | Admin JWT | Upload multipart fields `file` and optional `kind` |
| `DELETE` | `/api/admin/uploads?url=...` | Admin JWT | Delete an uploaded media object |
| `GET` | `/api/media/{kind}/{name}` | Public; S3 storage enabled | Stream media; supports byte ranges |
| `GET` | `/api/health` | Public | Check API and database connectivity |

Upload `kind` is one of `image`, `video`, `subtitle`, or `audio`. The API
validates file extensions and per-kind size limits before storing the upload.

## Build and verification commands

```sh
# Frontend
cd frontend
npm ci
npm run build

# Backend
cd ../backend
mvn test
mvn package
```

## Security and operations notes

- Never commit `.env`, `.env.local`, Neon credentials, JWT secrets, or storage
  keys. Use a secret manager for deployed services.
- Replace the configured admin password before deployment; the documented
  application fallback is for development only.
- Keep `JPA_DDL_AUTO=validate` in production and ensure the database schema is
  prepared before starting the API.
- Demo seeding is disabled by default and should remain disabled in production.
- The Compose deployment uses external Neon Postgres and S3-compatible object
  storage; configure backups and access policies for both services separately.
