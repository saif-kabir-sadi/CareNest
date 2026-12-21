# CareNest — Setup & Run Guide

## Prerequisites

- **Java 21** (`JAVA_HOME` configured)
- **PostgreSQL 17** (or **Docker Desktop** to use `docker-compose.yml`)
- **Node.js 20+** and **npm**

## 1. Start PostgreSQL Database (Production / Standard Dev)

Using Docker Compose:
```bash
docker compose up -d postgres
```

Or using a local PostgreSQL 17 installation:
```sql
CREATE DATABASE carenest;
CREATE USER carenest WITH PASSWORD 'carenest123';
GRANT ALL PRIVILEGES ON DATABASE carenest TO carenest;
```

## 2. Run Spring Boot Backend

From `backend/` (PostgreSQL mode):
```bash
./mvnw spring-boot:run
```
(On Windows PowerShell: `.\mvnw.cmd spring-boot:run`)

### Instant Local Preview (Optional `dev-h2` Profile without Postgres)
```powershell
cd backend
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=dev-h2"
```

- Swagger UI: `http://localhost:8080/swagger-ui.html`
- Health Check: `http://localhost:8080/api/v1/health`

## 3. Run React + Tailwind CSS Frontend

```bash
cd frontend
npm install
npm run dev
```
Open **`http://localhost:5173`** in your browser. Vite proxies `/api` requests automatically to `http://localhost:8080`.

## 4. Seeded Demo Accounts (when `carenest.seed.enabled=true`)

| Role | Email | Password |
| :--- | :--- | :--- |
| `PATIENT` | `patient@carenest.local` | `patient123` |
| `DOCTOR` | `doctor@carenest.local` | `doctor123` |
| `HOSPITAL_COMMITTEE` | `committee@carenest.local` | `committee123` |
| `LAB_ASSISTANT` | `lab@carenest.local` | `lab123` |
| `PLATFORM_ADMIN` | `admin@carenest.local` | `admin123` |

## 5. Run Automated Tests & Production Build

Backend integration tests (H2 PostgreSQL compatibility mode):
```bash
cd backend
./mvnw test
```

Frontend production build:
```bash
cd frontend
npm run build
```
