# CareNest — REST API Reference

Base URL: `http://localhost:8080/api/v1`  
Interactive Swagger UI: `http://localhost:8080/swagger-ui.html`

> **Note**: Endpoints are designed in clean REST style (`ResponseEntity<Dto>`, constructor-injected services, pagination via `PageResponseDto<T>`).

## 1. Authentication (`/auth`)
- `POST /auth/register` — Register a new Patient account (returns JWT + user info)
- `POST /auth/login` — Authenticate any role (`PATIENT`, `DOCTOR`, `LAB_ASSISTANT`, `HOSPITAL_COMMITTEE`, `PLATFORM_ADMIN`)
- `GET /auth/me` — Get current authenticated user profile

## 2. Public Catalog (`/public`)
- `GET /public/hospitals` — Paginated hospitals list (`city`, `search`, `page`, `size`)
- `GET /public/hospitals/{hospitalId}` — Hospital details
- `GET /public/hospitals/{hospitalId}/doctors` — Paginated doctors under a hospital (`specialization`, `search`)
- `GET /public/doctors/{doctorId}/schedules` — Weekly schedule slots for a doctor
- `GET /public/doctors/{doctorId}/available-slots?date=YYYY-MM-DD` — Computed open booking slots for a specific date

## 3. Platform Admin (`/admin`) — `PLATFORM_ADMIN`
- `POST /admin/hospitals` — Create a new hospital
- `PUT /admin/hospitals/{hospitalId}` — Update hospital info
- `POST /admin/hospitals/{hospitalId}/committee` — Create a Hospital Committee user for a hospital

## 4. Hospital Committee (`/committee`) — `HOSPITAL_COMMITTEE`
- `GET /committee/overview` — Hospital analytics & KPI summary
- `GET /committee/doctors` — List doctors in own hospital
- `POST /committee/doctors` — Add a new Doctor under own hospital
- `PATCH /committee/doctors/{doctorId}/status` — Activate/deactivate doctor
- `GET /committee/lab-assistants` — List lab assistants in own hospital
- `POST /committee/lab-assistants` — Add a new Lab Assistant under own hospital
- `POST /committee/doctors/{doctorId}/schedules` — Add schedule block for a hospital doctor
- `DELETE /committee/schedules/{scheduleId}` — Remove a schedule block
- `GET /committee/appointments` — View all appointments for own hospital (`date`, `status`)
- `PATCH /committee/appointments/{appointmentId}/status` — Update appointment status / committee notes
- `GET /committee/patients` — Search patients who have appointments/reports in own hospital

## 5. Doctor (`/doctor`) — `DOCTOR`
- `GET /doctor/profile` — Get own doctor profile
- `GET /doctor/schedules` — View own schedules
- `POST /doctor/schedules` — Add own schedule slot
- `DELETE /doctor/schedules/{scheduleId}` — Delete own schedule slot
- `GET /doctor/appointments` — View own appointments (`date`, `status`)
- `GET /doctor/appointments/{appointmentId}/patient-summary` — View patient demographics, allergies, chronic conditions, past prescriptions & lab reports
- `PATCH /doctor/appointments/{appointmentId}/status` — Mark `IN_PROGRESS` / `COMPLETED`
- `POST /doctor/appointments/{appointmentId}/prescription` — Create & share digital prescription + care instructions

## 6. Lab Assistant (`/lab`) — `LAB_ASSISTANT`
- `GET /lab/patients` — List/search patients registered or visiting own hospital
- `GET /lab/reports` — List lab reports uploaded in own hospital
- `POST /lab/reports` (`multipart/form-data`) — Upload PDF/image lab report + structured findings for a patient

## 7. Patient (`/patient`) — `PATIENT`
- `GET /patient/profile` / `PUT /patient/profile` — View & update health profile (blood group, allergies, chronic conditions, emergency contact)
- `POST /patient/appointments` — Book online appointment (validates schedule & prevents double-booking)
- `GET /patient/appointments` — View own appointments
- `PATCH /patient/appointments/{appointmentId}/cancel` — Cancel own upcoming appointment
- `GET /patient/prescriptions` — List own prescriptions
- `GET /patient/prescriptions/{prescriptionId}` — View full prescription + care instructions
- `GET /patient/prescriptions/{prescriptionId}/pdf` — Download formatted Prescription PDF
- `GET /patient/lab-reports` — List own lab reports
- `GET /patient/lab-reports/{reportId}/download` — Download/view uploaded lab report file

## 8. Notifications (`/notifications`) — Authenticated Users
- `GET /notifications` — List unread/recent notifications
- `PATCH /notifications/{id}/read` — Mark notification as read
