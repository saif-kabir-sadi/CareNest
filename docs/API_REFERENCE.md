# CareNest REST API reference

Use the [local API base](http://localhost:8080/api/v1) and [Swagger UI](http://localhost:8080/swagger-ui.html). Protected routes require the CareNest session cookie. Call `GET /auth/csrf` and send the returned token in `X-CSRF-TOKEN` for requests that change data, including login and registration. Keep the session cookie between requests. Requests with JSON bodies use `Content-Type: application/json`.

Paginated endpoints accept zero-based `page` and `size` and return `content`, `page`, `size`, `totalElements`, `totalPages`, and `last`. Example dates use `YYYY-MM-DD`. Appointment statuses are `PENDING`, `CONFIRMED`, `IN_PROGRESS`, `COMPLETED`, and `CANCELLED`.

## Health and authentication

| Method and path | Behavior |
| --- | --- |
| `GET /health` | Public backend health check |
| `GET /auth/options` | Show whether Google Sign-In and demo accounts are enabled |
| `GET /auth/csrf` | Return the session's CSRF token |
| `POST /auth/register` | Create a Patient account, start a session, and return `user` |
| `POST /auth/login` | Sign in using `email` and `password` start a session, and return `user` |
| `GET /auth/me` | Return the current authenticated user |
| `POST /auth/logout` | Invalidate the current session |
| `POST /auth/google/link` | Confirm the password before linking a Patient account to Google |
| `POST /auth/recovery` | Accept a Patient recovery request with `email` and return 202 |
| `POST /auth/recovery/reset` | Set a new password with a valid one-time `token` and `password`, then return 204 |

When configured, the browser starts Google Sign-In at `/api/oauth2/authorization/google`. Google redirects to `/api/login/oauth2/code/google`.

## Public catalog

| Method and path | Behavior |
| --- | --- |
| `GET /public/hospitals` | List active hospitals. Accepts `city`, `search`, `page`, and `size`. |
| `GET /public/hospitals/{hospitalId}` | Get public hospital details |
| `GET /public/hospitals/{hospitalId}/doctors` | List hospital doctors. Accepts `specialization`, `search`, `page`, and `size`. |
| `GET /public/hospitals/{hospitalId}/specializations` | List the hospital's specialties |
| `GET /public/doctors/{doctorId}` | Get a doctor profile |
| `GET /public/doctors/{doctorId}/schedules` | List weekly schedule blocks |
| `GET /public/doctors/{doctorId}/available-slots` | Get slots for the required `date` query parameter |

## Platform Admin

| Method and path | Behavior |
| --- | --- |
| `GET /admin/activity` | Return the last seven days of network activity |
| `GET /admin/hospitals` | Paginate hospitals, including inactive ones |
| `POST /admin/hospitals` | Create a hospital |
| `PUT /admin/hospitals/{hospitalId}` | Update hospital details |
| `PATCH /admin/hospitals/{hospitalId}/status` | Activate or deactivate via `{"active": true}` or `{"active": false}` |
| `POST /admin/hospitals/{hospitalId}/committee` | Create a committee account for an active hospital |

## Hospital Committee

| Method and path | Behavior |
| --- | --- |
| `GET /committee/overview` | Get KPIs for the assigned hospital |
| `GET /committee/activity` | Return the last seven days of hospital activity |
| `GET /committee/doctors`, `POST /committee/doctors` | Paginate hospital doctors or create a doctor account and profile |
| `PATCH /committee/doctors/{doctorId}/status` | Set `active` for a doctor in the hospital |
| `POST /committee/doctors/{doctorId}/schedules` | Add a schedule block |
| `DELETE /committee/schedules/{scheduleId}` | Remove a hospital schedule block |
| `GET /committee/lab-assistants`, `POST /committee/lab-assistants` | Paginate or create hospital lab assistant accounts |
| `GET /committee/appointments` | Paginate hospital appointments with optional `date` and `status` filters |
| `PATCH /committee/appointments/{appointmentId}/status` | Update `status` and optional `committeeNotes` |
| `GET /committee/lab-reports` | Paginate the hospital's report audit |
| `GET /committee/patients` | Paginate active patients with a non-cancelled appointment at the assigned hospital. Accepts `search`. |

## Doctor

| Method and path | Behavior |
| --- | --- |
| `GET /doctor/profile` | Get the signed-in doctor's profile |
| `GET /doctor/schedules`, `POST /doctor/schedules` | List or add personal schedule blocks |
| `DELETE /doctor/schedules/{scheduleId}` | Remove a personal schedule block |
| `GET /doctor/appointments` | Paginate the doctor's appointments with optional `date` and `status` filters. The portal applies name, email, and token search to the fetched visits. |
| `GET /doctor/appointments/{appointmentId}/patient-summary` | Get patient profile and clinical history for the doctor's appointment |
| `PATCH /doctor/appointments/{appointmentId}/status` | Update clinical visit status via `status` |
| `POST /doctor/appointments/{appointmentId}/prescription` | Create and share a prescription with care instructions |
| `GET /doctor/prescriptions` | Paginate prescriptions issued by the doctor |
| `GET /doctor/prescriptions/{prescriptionId}/pdf` | Download an authorized prescription PDF |
| `GET /doctor/lab-reports/{reportId}/download` | Download an authorized lab report file |

## Lab Assistant

| Method and path | Behavior |
| --- | --- |
| `GET /lab/patients` | Paginate active patients with a non-cancelled appointment or an active walk-in lab grant at the assigned hospital. Accepts `search`. |
| `GET /lab/reports` | Paginate reports in the assigned hospital |
| `POST /lab/reports` | Upload a report to the assigned hospital |
| `GET /lab/reports/{reportId}/download` | Download an authorized hospital report |

Upload with `multipart/form-data`. Required fields are `patientId`, `testName`, and `file`. Optional fields are `appointmentId`, `testCategory`, `resultSummary`, `referenceRange`, `statusFlag`, and `remarks`. Uploads require a non-cancelled visit or a valid walk-in lab grant at the lab's hospital. An explicitly supplied appointment must match the patient and hospital. The file must be PDF, PNG, or JPEG. The server allows files up to 10 MB and multipart requests up to 12 MB.

## Patient

| Method and path | Behavior |
| --- | --- |
| `GET /patient/profile`, `PUT /patient/profile` | Read or update the signed-in patient's health profile |
| `GET /patient/appointments`, `POST /patient/appointments` | Paginate personal appointments or book a slot |
| `PATCH /patient/appointments/{appointmentId}/cancel` | Cancel an eligible personal appointment |
| `GET /patient/prescriptions` | Paginate personal prescriptions |
| `GET /patient/prescriptions/{prescriptionId}` | Get a prescription and its care instructions |
| `GET /patient/prescriptions/{prescriptionId}/pdf` | Download a generated prescription PDF |
| `GET /patient/lab-access/{hospitalId}` | Check the signed-in patient's temporary walk-in lab grant |
| `PUT /patient/lab-access/{hospitalId}` | Allow the selected hospital lab to upload reports for 24 hours |
| `DELETE /patient/lab-access/{hospitalId}` | Revoke the temporary grant |
| `GET /patient/lab-reports` | Paginate personal lab reports |
| `GET /patient/lab-reports/{reportId}/download` | Download a lab report file |

## Notifications

All signed-in roles can use their inbox.

| Method and path | Behavior |
| --- | --- |
| `GET /notifications` | Paginate personal notifications, newest first. The default size is 15 and the maximum is 50. |
| `GET /notifications/unread-count` | Return `{"unreadCount": 0}` with the current unread total |
| `PATCH /notifications/{notificationId}/read` | Mark an owned notification as read and return 204 |
| `PATCH /notifications/read-all` | Mark all personal notifications as read and return 204 |

### Broadcasts

| Sender | Audience | Eligible recipients |
| --- | --- | --- |
| Platform Admin | `PATIENTS` | Active Patient accounts across the network |
| Platform Admin | `COMMITTEES` | Active Hospital Committee accounts across the network |
| Hospital Committee | `PATIENTS` | Active patients with at least one non-cancelled appointment at the sender's hospital |
| Hospital Committee | `DOCTORS` | Active Doctor accounts assigned to the sender's hospital |
| Hospital Committee | `LAB_ASSISTANTS` | Active Lab Assistant accounts assigned to the sender's hospital |

Call `GET /notifications/broadcast/recipients?audience=PATIENTS` to preview the recipient count. It returns `{"count": N}`. Send the confirmed count in the `POST /notifications/broadcast` request body.

```json
{
  "audience": "PATIENTS",
  "title": "Clinic hours update",
  "message": "The outpatient desk opens at 9 a.m. on Monday.",
  "expectedCount": 3
}
```

The title and message must be non-blank and are limited to 150 and 2,000 characters. The expected count must be positive. A successful send returns `{"count": N}`, representing the number of inbox entries created. A count mismatch returns HTTP 400 and rolls back the send. An audience outside the sender's permissions returns HTTP 403.
