# CareNest — PostgreSQL Database Schema

## Entity Relationship Summary

```text
Hospital 1 ───< User (HOSPITAL_COMMITTEE, DOCTOR, LAB_ASSISTANT)
Hospital 1 ───< DoctorProfile >─── 1 User
DoctorProfile 1 ───< DoctorSchedule
User (PATIENT) 1 ─── 1 PatientProfile
Hospital 1 ───< Appointment >─── DoctorProfile & User (Patient)
Appointment 1 ─── 0..1 Prescription
Hospital 1 ───< LabReport >─── User (Patient) & User (LabAssistant) & Optional Appointment
User 1 ───< Notification
```

## Core Tables & Indexes

### 1. `hospitals`
- `id` (BIGSERIAL PK)
- `name` (VARCHAR, NOT NULL)
- `code` (VARCHAR, UNIQUE, NOT NULL)
- `address`, `city`, `phone`, `email`, `description`
- `emergency_available` (BOOLEAN, DEFAULT TRUE)
- `active` (BOOLEAN, DEFAULT TRUE)
- `created_at` (TIMESTAMP)
- **Indexes**: `idx_hospitals_city_active (city, active)`

### 2. `users`
- `id` (BIGSERIAL PK)
- `full_name` (VARCHAR, NOT NULL)
- `email` (VARCHAR, UNIQUE, NOT NULL)
- `password_hash` (VARCHAR, NOT NULL)
- `phone` (VARCHAR)
- `role` (VARCHAR ENUM: `PLATFORM_ADMIN`, `HOSPITAL_COMMITTEE`, `DOCTOR`, `LAB_ASSISTANT`, `PATIENT`)
- `hospital_id` (BIGINT FK → `hospitals.id`, nullable for `PATIENT`/`PLATFORM_ADMIN`)
- `active` (BOOLEAN, DEFAULT TRUE)
- `created_at` (TIMESTAMP)
- **Indexes**: `idx_users_role_hospital (role, hospital_id)`

### 3. `doctor_profiles`
- `id` (BIGSERIAL PK)
- `user_id` (BIGINT UNIQUE FK → `users.id`)
- `hospital_id` (BIGINT FK → `hospitals.id`)
- `specialization` (VARCHAR, NOT NULL)
- `qualification` (VARCHAR)
- `license_number` (VARCHAR)
- `experience_years` (INTEGER)
- `consultation_fee` (NUMERIC(10,2))
- `chamber_room` (VARCHAR)
- `bio` (TEXT)
- `active` (BOOLEAN, DEFAULT TRUE)
- **Indexes**: `idx_doctor_hospital_spec (hospital_id, specialization, active)`

### 4. `doctor_schedules`
- `id` (BIGSERIAL PK)
- `doctor_id` (BIGINT FK → `doctor_profiles.id`)
- `hospital_id` (BIGINT FK → `hospitals.id`)
- `day_of_week` (VARCHAR: `MONDAY`..`SUNDAY`)
- `start_time` (TIME)
- `end_time` (TIME)
- `slot_duration_minutes` (INTEGER, DEFAULT 20)
- `max_patients_per_slot` (INTEGER, DEFAULT 1)
- `active` (BOOLEAN, DEFAULT TRUE)
- **Indexes**: `idx_schedule_doctor_day (doctor_id, day_of_week, active)`

### 5. `patient_profiles`
- `id` (BIGSERIAL PK)
- `user_id` (BIGINT UNIQUE FK → `users.id`)
- `date_of_birth` (DATE)
- `gender` (VARCHAR)
- `blood_group` (VARCHAR)
- `allergies` (TEXT)
- `chronic_conditions` (TEXT)
- `emergency_contact_name` (VARCHAR)
- `emergency_contact_phone` (VARCHAR)
- `address` (TEXT)

### 6. `appointments`
- `id` (BIGSERIAL PK)
- `hospital_id` (BIGINT FK → `hospitals.id`)
- `doctor_id` (BIGINT FK → `doctor_profiles.id`)
- `patient_id` (BIGINT FK → `users.id`)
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
- `id` (BIGSERIAL PK)
- `appointment_id` (BIGINT UNIQUE FK → `appointments.id`)
- `hospital_id` (BIGINT FK → `hospitals.id`)
- `doctor_id` (BIGINT FK → `doctor_profiles.id`)
- `patient_id` (BIGINT FK → `users.id`)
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
- `id` (BIGSERIAL PK)
- `hospital_id` (BIGINT FK → `hospitals.id`)
- `patient_id` (BIGINT FK → `users.id`)
- `appointment_id` (BIGINT FK → `appointments.id`, nullable)
- `uploaded_by_id` (BIGINT FK → `users.id`)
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
- `id` (BIGSERIAL PK)
- `user_id` (BIGINT FK → `users.id`)
- `title` (VARCHAR)
- `message` (TEXT)
- `type` (VARCHAR)
- `reference_id` (BIGINT)
- `is_read` (BOOLEAN, DEFAULT FALSE)
- `created_at` (TIMESTAMP)
- **Indexes**: `idx_notif_user_read (user_id, is_read, created_at)`
