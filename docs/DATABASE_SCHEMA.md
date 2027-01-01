# CareNest database schema

PostgreSQL 17 is the standard database. The [JPA entities](../backend/src/main/java/com/carenest/backend/model)
define the schema. The standard profile uses Hibernate `ddl-auto: update`. The
local `dev-h2` profile uses `create-drop` against an in-memory H2 database.

## Entity relationships

```mermaid
erDiagram
    HOSPITALS o|--o{ USERS : assigns
    HOSPITALS ||--o{ DOCTOR_PROFILES : employs
    USERS ||--o| DOCTOR_PROFILES : has
    USERS ||--o| PATIENT_PROFILES : has
    DOCTOR_PROFILES ||--o{ DOCTOR_SCHEDULES : defines
    HOSPITALS ||--o{ DOCTOR_SCHEDULES : hosts
    HOSPITALS ||--o{ APPOINTMENTS : hosts
    DOCTOR_PROFILES ||--o{ APPOINTMENTS : serves
    USERS ||--o{ APPOINTMENTS : books
    APPOINTMENTS ||--o| PRESCRIPTIONS : produces
    HOSPITALS ||--o{ PRESCRIPTIONS : issues
    DOCTOR_PROFILES ||--o{ PRESCRIPTIONS : writes
    USERS ||--o{ PRESCRIPTIONS : receives
    HOSPITALS ||--o{ LAB_REPORTS : owns
    APPOINTMENTS o|--o{ LAB_REPORTS : links
    USERS ||--o{ LAB_REPORTS : receives
    USERS ||--o{ LAB_REPORTS : uploads
    USERS ||--o{ NOTIFICATIONS : receives
```

## Core Tables & Indexes

### 1. `hospitals`
- `id` (BIGINT, generated PK)
- `name` (VARCHAR, NOT NULL)
- `code` (VARCHAR, UNIQUE, NOT NULL)
- `address`, `city`, `phone`, `email`, `description`
- `emergency_available` (BOOLEAN, initialized to true in the entity)
- `active` (BOOLEAN, initialized to true in the entity)
- `created_at` (TIMESTAMP)
- **Indexes**: `idx_hospitals_city_active (city, active)`

### 2. `users`
- `id` (BIGINT, generated PK)
- `full_name` (VARCHAR, NOT NULL)
- `email` (VARCHAR, UNIQUE, NOT NULL)
- `password_hash` (VARCHAR, NOT NULL)
- `google_subject` (VARCHAR(255), nullable and unique for linked accounts)
- `phone` (VARCHAR)
- `role` (VARCHAR: `PLATFORM_ADMIN`, `HOSPITAL_COMMITTEE`, `DOCTOR`, `LAB_ASSISTANT`, `PATIENT`)
- `hospital_id` (BIGINT FK references `hospitals.id`, nullable for `PATIENT`/`PLATFORM_ADMIN`)
- `active` (BOOLEAN, initialized to true in the entity)
- `session_version` (BIGINT, increments when account access or scope changes)
- `created_at` (TIMESTAMP)
- **Indexes**: `idx_users_role_hospital (role, hospital_id)`

### 3. `doctor_profiles`
- `id` (BIGINT, generated PK)
- `user_id` (BIGINT UNIQUE FK references `users.id`)
- `hospital_id` (BIGINT FK references `hospitals.id`)
- `specialization` (VARCHAR, NOT NULL)
- `qualification` (VARCHAR)
- `license_number` (VARCHAR)
- `experience_years` (INTEGER)
- `consultation_fee` (NUMERIC(10,2))
- `chamber_room` (VARCHAR)
- `bio` (TEXT)
- `active` (BOOLEAN, initialized to true in the entity)
- **Indexes**: `idx_doctor_hospital_spec (hospital_id, specialization, active)`

### 4. `doctor_schedules`
- `id` (BIGINT, generated PK)
- `doctor_id` (BIGINT FK references `doctor_profiles.id`)
- `hospital_id` (BIGINT FK references `hospitals.id`)
- `day_of_week` (VARCHAR: `MONDAY`..`SUNDAY`)
- `start_time` (TIME)
- `end_time` (TIME)
- `slot_duration_minutes` (INTEGER, initialized to 20 in the entity)
- `max_patients_per_slot` (INTEGER, initialized to 1 in the entity)
- `active` (BOOLEAN, initialized to true in the entity)
- **Indexes**: `idx_schedule_doctor_day (doctor_id, day_of_week, active)`

### 5. `patient_profiles`
- `id` (BIGINT, generated PK)
- `user_id` (BIGINT UNIQUE FK references `users.id`)
- `date_of_birth` (DATE)
- `gender` (VARCHAR)
- `blood_group` (VARCHAR)
- `allergies` (TEXT)
- `chronic_conditions` (TEXT)
- `emergency_contact_name` (VARCHAR)
- `emergency_contact_phone` (VARCHAR)
- `address` (TEXT)

### 6. `appointments`
- `id` (BIGINT, generated PK)
- `hospital_id` (BIGINT FK references `hospitals.id`)
- `doctor_id` (BIGINT FK references `doctor_profiles.id`)
- `patient_id` (BIGINT FK references `users.id`)
- `appointment_date` (DATE, NOT NULL)
- `start_time` (TIME, NOT NULL)
- `end_time` (TIME, NOT NULL)
- `token_number` (INTEGER, NOT NULL)
- `status` (VARCHAR: `PENDING`, `CONFIRMED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`)
- `symptoms` (TEXT)
- `committee_notes` (TEXT)
- `created_at` (TIMESTAMP)
- **Indexes**: `idx_appt_doctor_date (doctor_id, appointment_date, status)`, `idx_appt_patient (patient_id, appointment_date)`, `idx_appt_hospital (hospital_id, appointment_date)`

### 7. `prescriptions`
- `id` (BIGINT, generated PK)
- `appointment_id` (BIGINT UNIQUE FK references `appointments.id`)
- `hospital_id` (BIGINT FK references `hospitals.id`)
- `doctor_id` (BIGINT FK references `doctor_profiles.id`)
- `patient_id` (BIGINT FK references `users.id`)
- `diagnosis` (TEXT, NOT NULL)
- `clinical_notes` (TEXT)
- `medications_json` (TEXT — structured JSON array of `{name, dosage, frequency, duration, instruction}`)
- `lifestyle_guidelines` (TEXT — *"Ki Ki Mene Cholte Hobe"* / daily routine rules)
- `dietary_advice` (TEXT — foods to eat / avoid)
- `precautions` (TEXT — warning signs & precautions)
- `recommended_tests` (TEXT)
- `follow_up_date` (DATE)
- `created_at` (TIMESTAMP)
- **Indexes**: `idx_rx_patient (patient_id, created_at)`

### 8. `lab_reports`
- `id` (BIGINT, generated PK)
- `hospital_id` (BIGINT FK references `hospitals.id`)
- `patient_id` (BIGINT FK references `users.id`)
- `appointment_id` (BIGINT FK references `appointments.id`, nullable)
- `uploaded_by_id` (BIGINT FK references `users.id`)
- `test_name` (VARCHAR, NOT NULL)
- `test_category` (VARCHAR)
- `result_summary` (TEXT)
- `reference_range` (VARCHAR)
- `status_flag` (VARCHAR: `NORMAL`, `ABNORMAL`, `CRITICAL`, `PENDING_REVIEW`)
- `remarks` (TEXT)
- `file_name` (VARCHAR)
- `file_path` (VARCHAR)
- `content_type` (VARCHAR)
- `file_size_bytes` (BIGINT)
- `uploaded_at` (TIMESTAMP)
- **Indexes**: `idx_lab_patient (patient_id, uploaded_at)`, `idx_lab_hospital (hospital_id, uploaded_at)`

### 9. `notifications`
- `id` (BIGINT, generated PK)
- `user_id` (BIGINT FK references `users.id`)
- `title` (VARCHAR(150), NOT NULL)
- `message` (TEXT, NOT NULL)
- `type` (VARCHAR(40), NOT NULL)
- `reference_id` (BIGINT, nullable application reference)
- `is_read` (BOOLEAN, NOT NULL, initialized to false)
- `created_at` (TIMESTAMP)
- **Indexes**: `idx_notif_user_read (user_id, is_read, created_at)`

## Additional security tables

- `patient_lab_access` stores `patient_id`, `hospital_id`, and `expires_at` with one grant per pair. The grant applies to lab lookup and uploads for walk-ins.
- `password_recovery_tickets` stores a token digest, the patient reference, and expiry. A patient has at most one current ticket. Successful reset consumes it inside the password update transaction.

## Storage and state

- Hospital deactivation updates `hospitals.active`. The hospital row and related clinical records remain in the database.
- Lab report binaries are stored under `LAB_REPORTS_DIR`. The table keeps the filename, path, MIME type, byte size, and clinical metadata. Prescription PDFs are generated from prescription data on request.
- Appointment capacity and daily token numbering are checked by booking logic. A prescription's unique `appointment_id` allows one prescription per appointment.
- Each notification belongs to one recipient. Appointment, prescription, and report notifications can use `reference_id` to identify the relevant record. Announcements use `type = 'ANNOUNCEMENT'` and a null `reference_id`.
- Broadcasts insert an unread row for each eligible active account. For Committee broadcasts to patients, the recipient query uses an `EXISTS` check for non-cancelled appointments at that hospital, so multiple visits yield one notification. Read state is stored on each recipient row.

See the [notification API](API_REFERENCE.md#notifications) for the complete audience rules.
