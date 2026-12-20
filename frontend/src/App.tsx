import { lazy, Suspense } from "react"
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import { PublicLayout } from "@/layouts/PublicLayout"
import { PortalLayout } from "@/layouts/PortalLayout"
import { ProtectedRoute } from "@/layouts/ProtectedRoute"
import { navigation, type Role } from "@/config/navigation"
import "./layouts/existing-pages.css"

const HomePage = lazy(() => import('./pages/HomePage'));
const HospitalDetailPage = lazy(() => import('./pages/HospitalDetailPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const PatientDashboard = lazy(() => import('./pages/PatientDashboard'));
const DoctorDashboard = lazy(() => import('./pages/DoctorDashboard'));
const CommitteeDashboard = lazy(() => import('./pages/CommitteeDashboard'));
const LabDashboard = lazy(() => import('./pages/LabDashboard'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

const portals = {
  PATIENT: PatientDashboard,
  DOCTOR: DoctorDashboard,
  HOSPITAL_COMMITTEE: CommitteeDashboard,
  LAB_ASSISTANT: LabDashboard,
  PLATFORM_ADMIN: AdminDashboard,
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<p role="status" className="p-8 text-center">Loading CareNest…</p>}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/hospitals/:hospitalId" element={<HospitalDetailPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>
          <Route element={<PortalLayout />}>
            {(Object.keys(portals) as Role[]).map(role => {
              const Page = portals[role]
              return <Route key={role} path={navigation[role][0].to}
                element={<ProtectedRoute role={role}><Page /></ProtectedRoute>} />
            })}
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
