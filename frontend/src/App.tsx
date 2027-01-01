import { lazy, Suspense } from "react"
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import { ClinicalLayout } from "@/layouts/ClinicalLayout"
import { PublicLayout } from "@/layouts/PublicLayout"
import { PortalLayout } from "@/layouts/PortalLayout"
import { ProtectedRoute } from "@/layouts/ProtectedRoute"

const HomePage = lazy(() => import('./pages/HomePage'));
const HospitalDetailPage = lazy(() => import('./pages/HospitalDetailPage'));
const AuthScreen = lazy(() => import("@/pages/auth/AuthScreen"))
const PasswordRecovery = lazy(() => import("@/pages/auth/PasswordRecovery"))

const Overview = lazy(() => import("@/pages/patient/Overview"))
const Appointments = lazy(() => import("@/pages/patient/Appointments"))
const Prescriptions = lazy(() => import("@/components/clinical/Prescriptions"))
const Reports = lazy(() => import("@/pages/patient/Reports"))
const Profile = lazy(() => import("@/pages/patient/Profile"))
const Notifications = lazy(() => import("@/pages/patient/Notifications"))
const Queue = lazy(() => import("@/pages/doctor/Queue"))
const Schedules = lazy(() => import("@/pages/doctor/Schedules"))
const Consult = lazy(() => import("@/pages/doctor/Consult"))

const CommitteeOverview = lazy(() => import("@/pages/committee/Overview"))
const CommitteeAppointments = lazy(() => import("@/pages/committee/Appointments"))
const CommitteeDoctors = lazy(() => import("@/pages/committee/Doctors"))
const LabStaff = lazy(() => import("@/pages/committee/Staff"))
const ReportAudit = lazy(() => import("@/pages/committee/Audit"))

const UploadReport = lazy(() => import("@/pages/lab/Upload"))
const LabReports = lazy(() => import("@/pages/lab/Reports"))

const BroadcastNotifications = lazy(() => import("@/pages/operations/BroadcastNotifications"))

const AdminOverview = lazy(() => import("@/pages/admin/Overview"))
const AdminHospitals = lazy(() => import("@/pages/admin/Hospitals"))
const AdminCommittee = lazy(() => import("@/pages/admin/Committee"))

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<p role="status" className="p-8 text-center">Loading CareNest.</p>}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/hospitals/:hospitalId" element={<HospitalDetailPage />} />
            <Route path="/recover-password" element={<PasswordRecovery />} />
            <Route path="/reset-password" element={<PasswordRecovery />} />
            <Route element={<AuthScreen/>}>
              <Route path="/login" />
              <Route path="/register" />
            </Route>
          </Route>
          <Route element={<PortalLayout />}>
            <Route path="/patient" element={<ProtectedRoute role="PATIENT"><ClinicalLayout role="PATIENT"/></ProtectedRoute>}>
              <Route index element={<Overview/>}/>
              <Route path="appointments" element={<Appointments/>}/>
              <Route path="prescriptions" element={<Prescriptions/>}/>
              <Route path="reports" element={<Reports/>}/>
              <Route path="profile" element={<Profile/>}/>
              <Route path="notifications" element={<Notifications/>}/>
            </Route>
            <Route path="/doctor" element={<ProtectedRoute role="DOCTOR"><ClinicalLayout role="DOCTOR"/></ProtectedRoute>}>
              <Route index element={<Queue/>}/>
              <Route path="schedules" element={<Schedules/>}/>
              <Route path="prescriptions" element={<Prescriptions/>}/>
              <Route path="consult/:id" element={<Consult/>}/>
            </Route>
            <Route path="/committee" element={<ProtectedRoute role="HOSPITAL_COMMITTEE"><ClinicalLayout role="HOSPITAL_COMMITTEE"/></ProtectedRoute>}>
              <Route index element={<CommitteeOverview/>}/>
              <Route path="appointments" element={<CommitteeAppointments/>}/>
              <Route path="doctors" element={<CommitteeDoctors/>}/>
              <Route path="lab" element={<LabStaff/>}/>
              <Route path="reports" element={<ReportAudit/>}/>
              <Route path="notifications" element={<BroadcastNotifications/>}/>
            </Route>
            <Route path="/lab" element={<ProtectedRoute role="LAB_ASSISTANT"><ClinicalLayout role="LAB_ASSISTANT"/></ProtectedRoute>}>
              <Route index element={<UploadReport/>}/>
              <Route path="reports" element={<LabReports/>}/>
            </Route>
            <Route path="/admin" element={<ProtectedRoute role="PLATFORM_ADMIN"><ClinicalLayout role="PLATFORM_ADMIN"/></ProtectedRoute>}>
              <Route index element={<AdminOverview/>}/>
              <Route path="hospitals" element={<AdminHospitals/>}/>
              <Route path="committee" element={<AdminCommittee/>}/>
              <Route path="notifications" element={<BroadcastNotifications/>}/>
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
