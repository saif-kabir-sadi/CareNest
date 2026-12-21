# CareNest — Role-Based Multi-Hospital Healthcare Platform

CareNest is an optimized, full-stack multi-hospital healthcare management portal where patients, doctors, hospital committees, and lab assistants collaborate seamlessly.

## Core Features

- **Multi-Hospital Directory**: Browse hospitals, departments/specialties, doctors, and real-time doctor schedules.
- **Online Appointment Booking**: Slot-aware booking with double-booking prevention and automatic daily token numbers.
- **Hospital Committee Portal**: Monitor hospital KPIs, onboard doctors and lab assistants, configure schedules, and manage appointments.
- **Doctor Portal**: Inspect patient medical profiles (allergies, chronic history, past lab reports), write digital prescriptions, and attach **Care & Lifestyle Guidelines** (*what to follow, diet, precautions, follow-up date*).
- **Lab Assistant Portal**: Upload diagnostic lab reports (PDF/images + structured findings) directly to patient accounts—so patients never need to return to the hospital just to collect reports.
- **Patient Dashboard**: Track appointments, view/download formatted **Prescription PDFs**, and view/download **Lab Reports** anytime.
- **Performance Optimizations**: `@EntityGraph` / `JOIN FETCH` queries, database indexes, paginated APIs, Caffeine caching, GZIP compression, streaming file downloads, and React lazy-loaded role portals.

## Tech Stack

- **Backend**: Spring Boot 3.4.5, Java 21, Spring Security (JWT), Spring Data JPA, OpenPDF, Caffeine, SpringDoc OpenAPI
- **Database**: PostgreSQL 17 (with H2 PostgreSQL compatibility mode for tests & optional `dev-h2` local preview)
- **Frontend**: React 19, Vite, Tailwind CSS 4 and Radix UI, React Router, Axios

## Quick Start

1. Start PostgreSQL (`docker compose up -d postgres`) or use the optional `dev-h2` profile.
2. Backend: `cd backend && .\mvnw.cmd spring-boot:run` (`http://localhost:8080`)
3. Frontend: `cd frontend && npm install && npm run dev` (`http://localhost:5173`)

See [Setup & Run Guide](docs/SETUP_GUIDE.md) for full details and seeded demo accounts.

## Documentation

- [Feature Specification (PDF)](docs/CareNest_Feature_Specification.pdf)
- [System Architecture](docs/ARCHITECTURE.md)
- [Database Schema](docs/DATABASE_SCHEMA.md)
- [REST API Reference](docs/API_REFERENCE.md)
- [Setup & Run Guide](docs/SETUP_GUIDE.md)
