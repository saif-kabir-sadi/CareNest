import {
  Bell, Building2, CalendarDays, ClipboardList, FileText, FlaskConical, HeartPulse,
  Hospital, LogIn, Stethoscope, Upload, UserPlus, Users, type LucideIcon,
} from "lucide-react"

export type Destination = { label: string; to: string; icon: LucideIcon; badge?: "unread" }

export const roles = {
  PATIENT: "Patient",
  DOCTOR: "Doctor",
  HOSPITAL_COMMITTEE: "Committee",
  LAB_ASSISTANT: "Lab assistant",
  PLATFORM_ADMIN: "Platform admin",
}
export type Role = keyof typeof roles

export const directory: Destination = { label: "Find hospitals", to: "/", icon: Hospital }
export const guestLinks: Destination[] = [
  { label: "Sign in", to: "/login", icon: LogIn },
  { label: "Register", to: "/register", icon: UserPlus },
]

export const navigation: Record<Role, Destination[]> = {
  PATIENT: [
    { label: "Overview", to: "/patient", icon: HeartPulse },
    { label: "Appointments", to: "/patient/appointments", icon: CalendarDays },
    { label: "Prescriptions", to: "/patient/prescriptions", icon: FileText },
    { label: "Lab reports", to: "/patient/reports", icon: FlaskConical },
    { label: "Health profile", to: "/patient/profile", icon: HeartPulse },
    { label: "Notifications", to: "/patient/notifications", icon: Bell, badge: "unread" },
  ],
  DOCTOR: [
    { label: "Patient queue", to: "/doctor", icon: ClipboardList },
    { label: "Schedules", to: "/doctor/schedules", icon: CalendarDays },
    { label: "Issued prescriptions", to: "/doctor/prescriptions", icon: FileText },
  ],
  HOSPITAL_COMMITTEE: [
    { label: "Overview", to: "/committee", icon: Building2 },
    { label: "Appointments", to: "/committee/appointments", icon: CalendarDays },
    { label: "Doctors & schedules", to: "/committee/doctors", icon: Stethoscope },
    { label: "Lab assistants", to: "/committee/lab", icon: Users },
    { label: "Report audit", to: "/committee/reports", icon: ClipboardList },
    { label: "Send notification", to: "/committee/notifications", icon: Bell },
  ],
  LAB_ASSISTANT: [
    { label: "Upload report", to: "/lab", icon: Upload },
    { label: "Recent reports", to: "/lab/reports", icon: FlaskConical },
  ],
  PLATFORM_ADMIN: [
    { label: "Network overview", to: "/admin", icon: Building2 },
    { label: "Committee accounts", to: "/admin/committee", icon: Users },
    { label: "Hospitals", to: "/admin/hospitals", icon: Hospital },
    { label: "Send notification", to: "/admin/notifications", icon: Bell },
  ],
}
