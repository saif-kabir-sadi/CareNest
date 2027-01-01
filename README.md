# CareNest

CareNest is a multi-hospital portal for finding care, booking visits, and accessing prescriptions and lab reports. Each role has its own dashboard.

| Role | Main workflows |
| --- | --- |
| Patient | Register, browse hospitals and specialties, book an available slot, track visits, update a health profile, and download prescriptions and lab reports |
| Doctor | Search the personal appointment queue by patient name, email, or token, review clinical history, manage schedules, and issue prescriptions with follow-up instructions |
| Hospital Committee | Monitor hospital activity, create doctor and lab assistant accounts, manage schedules and appointments, audit report uploads, and notify eligible recipients |
| Lab Assistant | Find patients, upload PDF or image reports with structured findings, and review recent uploads |
| Platform Admin | Monitor network activity, create and manage hospitals, deactivate or reactivate hospitals, create committee accounts, and send network announcements |

The public homepage includes the hospital and specialty directories, a signed-in account summary, a guide to booking and follow-up, FAQ, and contact links. Signed-in users receive in-app notifications through the header bell.

## Run locally

Use Java 21 and Node.js 22.12+ or Node.js 20.19+ on the 20.x line. Open two terminals from the repository root. Start the demo backend in Windows PowerShell.

```powershell
cd backend
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=dev-h2"
```

Start the frontend in the second terminal.

```sh
cd frontend
npm ci
npm run dev
```

Open [CareNest](http://localhost:5173). The API listens on port 8080. See the setup guide for demo credentials, PostgreSQL, tests, and deployment configuration.

## Stack

React 19, TypeScript, Vite 7, Tailwind CSS 4, Radix UI, TanStack Query, and Axios on the frontend. Spring Boot 4.2.0, Java 21, Spring Security with browser sessions and optional Google Sign-In, Spring Data JPA, Caffeine, and OpenPDF on the backend. PostgreSQL 17 is the standard database. H2 is available for the local demo and integration tests.

## Documentation

- [Setup and run guide](docs/SETUP_GUIDE.md)
- [Production security and launch checklist](docs/SECURITY_LAUNCH.md)
- [Feature specification (PDF)](docs/CareNest_Feature_Specification.pdf)
- [System architecture](docs/ARCHITECTURE.md)
- [Database schema](docs/DATABASE_SCHEMA.md)
- [REST API reference](docs/API_REFERENCE.md)
