import { useState, type ReactNode } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  CalendarDays,
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Stethoscope,
  UserRound,
  Users,
  X,
} from 'lucide-react'
import { DenteliaLogo } from '@/components/common/DenteliaLogo'
import { LanguageSelector } from '@/components/common/LanguageSelector'
import { PreviewNotice } from '@/components/common/PreviewNotice'
import { useAuth } from '@/hooks/useAuth'
import { useLanguage } from '@/hooks/useLanguage'
import { cn } from '@/lib/utils'

export function AdminLayout({ children }: { children: ReactNode }) {
  const { t } = useLanguage()
  const { session, signOut } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const navItems = [
    { to: '/admin', icon: LayoutDashboard, label: t.admin.nav.dashboard, end: true },
    { to: '/admin/appointments', icon: ClipboardList, label: t.admin.nav.appointments },
    { to: '/admin/calendar', icon: CalendarDays, label: t.admin.nav.calendar },
    { to: '/admin/patients', icon: Users, label: t.admin.nav.patients },
    { to: '/admin/doctors', icon: UserRound, label: t.admin.nav.doctors },
    { to: '/admin/services', icon: Stethoscope, label: t.admin.nav.services },
    { to: '/admin/settings', icon: Settings, label: t.admin.nav.settings },
  ]

  const handleLogout = async () => {
    await signOut()
    navigate('/admin/login')
  }

  return (
    <div className="min-h-screen flex bg-[#F7FAFC] text-[#263746]">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#0F293D]/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 start-0 z-40 w-64 bg-[#173B56] text-slate-200 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full rtl:translate-x-full lg:rtl:translate-x-0'
        )}
      >
        <div className="flex items-center justify-between h-[72px] px-5 border-b border-white/10">
          <Link to="/admin" onClick={() => setSidebarOpen(false)}>
            <DenteliaLogo variant="light" subtitle={t.admin.brandSubtitle} />
          </Link>
          <button
            type="button"
            className="lg:hidden text-white p-1"
            onClick={() => setSidebarOpen(false)}
            aria-label={t.nav.closeMenu}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 flex flex-col gap-1" aria-label="Admin navigation">
          {navItems.map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-[#28A9A1] text-white font-semibold shadow-xs'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10 flex flex-col gap-1.5">
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.admin.nav.backToSite}</span>
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-rose-200 hover:bg-rose-500/20 hover:text-white transition cursor-pointer text-start"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.admin.nav.logout}</span>
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-[#173B56]"
              aria-label={t.nav.openMenu}
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="text-sm font-semibold text-[#173B56] truncate">
              {session?.fullName}
            </div>
          </div>
          <LanguageSelector />
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto flex flex-col gap-5">
          <PreviewNotice />
          {children}
        </main>
      </div>
    </div>
  )
}

