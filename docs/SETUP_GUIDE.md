# CareNest — Setup & Run Guide

## Prerequisites

- **Java 21** (`JAVA_HOME` configured)
- **PostgreSQL 17** (or **Docker Desktop** to use `docker-compose.yml`)
- **Node.js 20+** and **npm** (for Step 5 React frontend)

## 1. Start PostgreSQL Database

Using Docker Compose (recommended):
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

From `backend/`:
```bash
./mvnw spring-boot:run
```
(On Windows PowerShell: `.\mvnw.cmd spring-boot:run`)

Swagger UI will be available at: `http://localhost:8080/swagger-ui.html`  
Health Check: `http://localhost:8080/api/v1/health`

## 3. Run Automated Backend Tests

Tests run with H2 in PostgreSQL compatibility mode (`application-test.yml`), requiring zero external services:
```bash
cd backend
./mvnw test
```
