# CareNest — System Architecture

## 1. High-Level Overview

CareNest is a multi-hospital healthcare management platform built with:
- **Backend**: Spring Boot 3.4 (Java 21), Spring Web, Spring Security (JWT), Spring Data JPA, Caffeine Cache, OpenPDF, SpringDoc OpenAPI.
- **Database**: PostgreSQL 17 (with H2 PostgreSQL-compatibility mode for zero-dependency automated testing).
- **Frontend**: React 19 + Vite + Bootstrap 5 + React Router + Axios.

## 2. Backend Package Structure (Aligned with Reference REST Style)

```text
com.carenest.backend
├── CareNestBackendApplication.java
├── config/                  # Security, CORS, Cache (Caffeine), OpenAPI, Async/Compression
├── controller/              # REST Controllers (thin HTTP layer returning ResponseEntity)
├── dto/                     # Request & Response DTOs + PageResponseDto
├── exception/               # GlobalExceptionHandler & domain exceptions
├── model/                   # JPA Entities & Enums (Role, AppointmentStatus, etc.)
├── repository/              # Spring Data JPA repositories with @EntityGraph & indexes
├── security/                # JwtService, JwtAuthenticationFilter, CustomUserDetailsService
├── service/                 # Service interfaces (matching Simple-REST-API-in-SpringBoot style)
│   └── implementation/      # @Service implementations + PDF generator & file storage
└── bootstrap/               # Optional dev/demo DataSeeder (active on dev profile)
```

## 3. Role-Based Access Control (RBAC) & Hospital Isolation

| Role | Scope | Capabilities |
| :--- | :--- | :--- |
| `PLATFORM_ADMIN` | Platform-wide | Create/manage hospitals, create initial Hospital Committee admins |
| `HOSPITAL_COMMITTEE` | Single assigned `hospitalId` | View hospital analytics, add/manage Doctors & Lab Assistants, manage schedules & appointment status |
| `DOCTOR` | Single assigned `hospitalId` | Manage own schedules, view hospital appointments & patient medical history, create Prescriptions + Care Instructions |
| `LAB_ASSISTANT` | Single assigned `hospitalId` | Upload & manage lab test reports (PDF/Image + structured findings) for hospital patients |
| `PATIENT` | Own `patientId` | Browse hospitals/doctors/schedules, book appointments, view & download Prescriptions (PDF) & Lab Reports |

Hospital-scoped endpoints verify both the user's `Role` and that `authenticatedUser.hospitalId` matches the target resource's `hospitalId`.

## 4. Optimization Strategy

1. **Zero N+1 Queries**: Repositories use `@EntityGraph` or `JOIN FETCH` for nested entity reads (`DoctorProfile -> User, Hospital`, `Appointment -> Doctor, Patient, Hospital`).
2. **Open-in-View Disabled**: `spring.jpa.open-in-view=false` prevents long-lived database connections during view/JSON serialization.
3. **Pagination Everywhere**: All list endpoints accept `page`, `size`, and `sortBy` and return `PageResponseDto<T>`.
4. **Caffeine Caching**: Public read-heavy endpoints (`hospitals`, `specialties`, `doctorSchedules`) are cached in memory and automatically evicted on writes.
5. **GZIP Compression & Streaming**: HTTP responses are compressed via `server.compression.enabled=true`; PDFs and lab report files stream via Spring `Resource`.
6. **Frontend Code Splitting**: Every role portal (`PatientDashboard`, `DoctorDashboard`, `CommitteeDashboard`, `LabDashboard`, `AdminDashboard`) is lazy-loaded via `React.lazy()`.
