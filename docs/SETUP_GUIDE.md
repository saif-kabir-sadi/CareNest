# CareNest setup and run guide

## Prerequisites

- Java 21 with `JAVA_HOME` pointing to the JDK. Use the Maven wrapper in `backend/`.
- Node.js 22.12+ or Node.js 20.19+ on the 20.x line, with npm.
- PostgreSQL 17 or Docker Compose for PostgreSQL mode. The `dev-h2` profile uses an in-memory database.

## Run the backend

### Local demo with H2

In Windows PowerShell, start the backend from `backend/`.

```powershell
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=dev-h2"
```

On macOS or Linux, use `./mvnw spring-boot:run -Dspring-boot.run.profiles=dev-h2`. The profile creates and seeds a fresh database on startup. Restarting it resets the demo database.

### Standard development with PostgreSQL

From the repository root, run `docker compose up -d postgres`. The Compose service publishes port 5432 and persists its data in the `carenest_pg_data` volume. For a local PostgreSQL installation, create the user and database as a database administrator.

```sql
CREATE USER carenest WITH PASSWORD 'carenest123';
CREATE DATABASE carenest OWNER carenest;
```

From `backend/`, run `./mvnw spring-boot:run` on macOS or Linux, or `.\mvnw.cmd spring-boot:run` in Windows PowerShell.

- [Backend health](http://localhost:8080/api/v1/health)
- [Swagger UI](http://localhost:8080/swagger-ui.html)

## Run the frontend

Start the frontend in a second terminal from the repository root.

```sh
cd frontend
npm ci
npm run dev
```

Open [CareNest](http://localhost:5173). Vite proxies `/api` to `http://localhost:8080` during development. Start both services before testing sign-in or dashboard actions.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Patient | `patient@carenest.local` | `patient123` |
| Doctor | `doctor@carenest.local` | `doctor123` |
| Hospital Committee | `committee@carenest.local` | `committee123` |
| Lab Assistant | `lab@carenest.local` | `lab123` |
| Platform Admin | `admin@carenest.local` | `admin123` |

The standard seeder creates demo hospitals, schedules, and accounts when `carenest.seed.enabled=true`. In a working copy with the expanded preview seeders (`DemoPreviewSeeder` and `DemoReportFiles`), `dev-h2` also populates fictional patients, visits, prescriptions, lab reports, and notifications. Open the Committee or Admin overview for sample activity over the last seven days. The Patient and Doctor portals include sample prescription PDFs. The Patient and Lab Assistant portals include sample report scans.

### Try an announcement

1. Sign in as a demo Committee or Platform Admin and open **Send notification**.
2. Choose a recipient group, enter a title and message, and review the recipient count before confirming. The Committee patient group requires a non-cancelled appointment at that hospital. To test delivery to the seeded patient account across data sets, choose **Patients** as Platform Admin.
3. Sign in as the recipient in another browser session. Open the header bell to see the message and mark it read. Patients can also open **Notifications** from their dashboard and mark all notices read.

## Configuration

The following environment variables apply to the standard backend profile unless otherwise stated.

| Variable | Local default or purpose |
| --- | --- |
| `SERVER_PORT` | `8080` |
| `DB_URL` | `jdbc:postgresql://localhost:5432/carenest` |
| `DB_USERNAME`, `DB_PASSWORD` | `carenest`, `carenest123` |
| `CORS_ALLOWED_ORIGINS` | Comma-separated origins, with localhost ports 5173 and 3000 allowed by default |
| `LAB_REPORTS_DIR` | `uploads/lab-reports`, relative to the backend working directory |
| `SEED_ENABLED` | Defaults to `true` in the standard profile. Set it to `false` for deployed environments. The `dev-h2` profile enables seeding. |
| `VITE_API_BASE_URL` | Frontend build-time option. Defaults to same-origin `/api/v1`. |

To try Google Sign-In locally, set `GOOGLE_OAUTH_CLIENT_ID` and `GOOGLE_OAUTH_CLIENT_SECRET` in the backend environment. Register and set `GOOGLE_OAUTH_REDIRECT_URI` to `http://localhost:5173/api/login/oauth2/code/google`. Start the backend with profiles `dev-h2,google` and open the frontend through `http://localhost:5173`.

For production SMTP, database migrations, Google Workspace, and scanner setup, use the [security and launch checklist](SECURITY_LAUNCH.md).

## Tests and production build

- From `backend/`, run `./mvnw test` or `.\mvnw.cmd test`. Integration tests use H2 in PostgreSQL compatibility mode.
- From `frontend/`, run `npm run build`. The output is written to `frontend/dist/`.

See the [API reference](API_REFERENCE.md) for request formats and access rules.
