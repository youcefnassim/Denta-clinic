import type { ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { MotionConfig } from 'framer-motion'
import { AdminAppointmentsPage } from '@/admin/Appointments/AdminAppointmentsPage'
import { AdminCalendarPage } from '@/admin/Calendar/AdminCalendarPage'
import { AdminDashboardPage } from '@/admin/Dashboard/AdminDashboardPage'
import { AdminDoctorsPage } from '@/admin/Doctors/AdminDoctorsPage'
import { AdminLoginPage } from '@/admin/Login/AdminLoginPage'
import { AdminPatientsPage } from '@/admin/Patients/AdminPatientsPage'
import { AdminServicesPage } from '@/admin/Services/AdminServicesPage'
import { AdminSettingsPage } from '@/admin/Settings/AdminSettingsPage'
import { ScrollToTop } from '@/components/common/ScrollToTop'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { PublicLayout } from '@/components/layout/PublicLayout'
import { AuthProvider } from '@/context/AuthContext'
import { useAuth } from '@/hooks/useAuth'
import { LanguageProvider } from '@/i18n/LanguageContext'
import { AboutPage } from '@/pages/About/AboutPage'
import { BookingPage } from '@/pages/Booking/BookingPage'
import { ContactPage } from '@/pages/Contact/ContactPage'
import { DoctorsPage } from '@/pages/Doctors/DoctorsPage'
import { GalleryPage } from '@/pages/Gallery/GalleryPage'
import { HomePage } from '@/pages/Home/HomePage'
import { TreatmentsPage } from '@/pages/Treatments/TreatmentsPage'

function RequireStaff({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth()
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7FAFC] text-sm font-semibold text-[#173B56]">
        Chargement...
      </div>
    )
  }
  if (!session) return <Navigate to="/admin/login" replace />
  return <AdminLayout>{children}</AdminLayout>
}

export function App() {
  return (
    <HelmetProvider>
      <LanguageProvider>
        <AuthProvider>
          <MotionConfig reducedMotion="user">
            <BrowserRouter>
              <ScrollToTop />
              <Routes>
                {/* Public Clinic Website */}
                <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
                <Route path="/about" element={<PublicLayout><AboutPage /></PublicLayout>} />
                <Route path="/treatments" element={<PublicLayout><TreatmentsPage /></PublicLayout>} />
                <Route path="/doctors" element={<PublicLayout><DoctorsPage /></PublicLayout>} />
                <Route path="/gallery" element={<PublicLayout><GalleryPage /></PublicLayout>} />
                <Route path="/contact" element={<PublicLayout><ContactPage /></PublicLayout>} />
                <Route path="/booking" element={<PublicLayout><BookingPage /></PublicLayout>} />

                {/* Administrative Dashboard */}
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route path="/admin" element={<RequireStaff><AdminDashboardPage /></RequireStaff>} />
                <Route path="/admin/appointments" element={<RequireStaff><AdminAppointmentsPage /></RequireStaff>} />
                <Route path="/admin/calendar" element={<RequireStaff><AdminCalendarPage /></RequireStaff>} />
                <Route path="/admin/patients" element={<RequireStaff><AdminPatientsPage /></RequireStaff>} />
                <Route path="/admin/doctors" element={<RequireStaff><AdminDoctorsPage /></RequireStaff>} />
                <Route path="/admin/services" element={<RequireStaff><AdminServicesPage /></RequireStaff>} />
                <Route path="/admin/settings" element={<RequireStaff><AdminSettingsPage /></RequireStaff>} />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </MotionConfig>
        </AuthProvider>
      </LanguageProvider>
    </HelmetProvider>
  )
}

export default App

