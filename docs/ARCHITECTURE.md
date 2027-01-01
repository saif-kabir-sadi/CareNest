# CareNest system architecture

```mermaid
flowchart LR
    Browser["React SPA: public pages and five role portals"]
    API["Spring Boot REST API: sessions, controllers and services"]
    DB[("PostgreSQL 17 or local H2")]
    Files["Local lab report storage"]
    Browser -->|"JSON, multipart uploads and authenticated downloads"| API
    API -->|"Spring Data JPA and notification queries"| DB
    API -->|"Upload and stream report files"| Files
```

## Frontend

React 19 and TypeScript run on Vite 7. Tailwind CSS 4 and Radix UI provide styling and components. React Router splits the public directory, shared sign-in and patient registration screen, and role portals into routes. The landing page fetches hospital and specialty data and shows the appropriate dashboard shortcut and account summary for signed-in users. Axios sends API requests, and TanStack Query manages cached server state, request cancellation, and polling.

## Backend

Spring Boot 4.2.0 runs on Java 21. Controllers in `controller/` map versioned endpoints to application services. The `service/` and `service/implementation/` packages contain booking, clinical, storage, and notification logic. JPA entities live in `model/`, query definitions in `repository/`, and API contracts in `dto/`. The `security/` package restores the authenticated principal from an expiring server session, checks the current account, and handles optional Google OpenID Connect. The browser uses an HttpOnly cookie and sends a CSRF token on write requests. Patient password recovery uses an expiring, single-use email link and invalidates older sessions. SpringDoc exposes OpenAPI and Swagger UI in development.

## Role and record scope

| Role | Scope |
| --- | --- |
| Platform Admin | Network hospital administration, activity, committee account provisioning, and broadcasts to active Patient or Committee accounts |
| Hospital Committee | Assigned hospital for operational records, staffing, schedules, and announcements. Patient lookup requires a non-cancelled visit at that hospital. |
| Doctor | Own schedules and appointment queue, clinical summaries of those appointments, and authorized clinical downloads |
| Lab Assistant | Reports in the assigned hospital, with lookup for non-cancelled visits or patient-granted walk-in access at that hospital |
| Patient | Own appointments, health profile, prescriptions, and lab reports |
| All signed-in roles | Own notification inbox and read state |

The server applies role checks at endpoints and verifies record ownership or hospital scope where required. Public discovery lists active hospitals, and new bookings require an active hospital and doctor. Hospital deactivation uses a status flag, preserving existing records.

## Main data flows

- **Booking** starts with a date-specific slot lookup. The backend checks schedule alignment, duplicate bookings by the same patient, and slot capacity before assigning a token for that doctor and date.
- **Prescriptions** are linked to the appointment and store structured medications and care instructions. OpenPDF generates the PDF on request. The backend sends the PDF as bytes.
- **Lab reports** store searchable metadata and a file path in the database. PDF, PNG, and JPEG files live under the configured upload directory and are streamed to authorized clients.
- **Notifications** include appointment events, shared prescriptions, ready lab reports, and announcements. The broadcast service resolves the audience from the sender's role and hospital assignment. It uses one database insert-select for the eligible recipients and rolls back the send if the row count differs from the confirmed preview. The header bell polls its unread count every 15 seconds and polls recent messages while the menu is open.

## Data access and performance

- JPA uses targeted entity graphs and fetch joins. The open-in-view setting is disabled.
- List endpoints paginate where documented. Some small lists, such as activity series and specializations, return arrays.
- Caffeine caches public hospital, doctor, specialty, and schedule reads. Relevant writes evict cached entries.
- The server compresses eligible HTTP responses. Vite splits route and shared library bundles.
- PostgreSQL is the standard backend. The `dev-h2` profile uses an in-memory database with PostgreSQL compatibility mode. Integration tests also use H2.

See the [database schema](DATABASE_SCHEMA.md) and [API reference](API_REFERENCE.md).
