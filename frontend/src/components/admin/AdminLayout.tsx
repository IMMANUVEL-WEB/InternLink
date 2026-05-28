import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '../../store/authStore'
import {
  LayoutDashboard, Briefcase, Users, Calendar, Building2,
  LogOut, ChevronRight, Bell, Menu, X, Shield
} from 'lucide-react'
import { useEffect, useState } from 'react'
import clsx from 'clsx'
import ConfirmModal from '../shared/ConfirmModal'

const navItems = [
  { to: '/admin/dashboard',    label: 'Dashboard',    icon: LayoutDashboard },
]

export default function AdminLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, clearAuth } = useAuthStore()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)

  // Prevent back navigation out of the dashboard
  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      window.history.pushState(null, '', window.location.href)
    }
    
    window.history.pushState(null, '', window.location.href)
    window.addEventListener('popstate', handlePopState)
    
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const handleLogout = () => {
    clearAuth()
    navigate('/login', { replace: true })
  }

  const logout = () => {
    setShowLogoutConfirm(true)
  }

  const Sidebar = ({ mobile = false }) => (
    <div className={clsx(
      "flex flex-col h-full",
      mobile ? "p-4" : "p-5"
    )}>
      {/* Logo */}
      <Link to="/admin/dashboard" className="flex items-center gap-2.5 px-3 mb-8">
        <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-accent-500 rounded-lg flex items-center justify-center">
          <Briefcase size={15} className="text-white" />
        </div>
        <span className="font-bold text-surface-900">InternLink Admin</span>
      </Link>

      {/* Admin Info */}
      <div className="px-3 mb-6 pb-6 border-b border-surface-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-red-100 to-orange-100 rounded-xl flex items-center justify-center font-semibold text-red-600">
            <Shield size={20} />
          </div>
          <div className="min-w-0">
            <p className="font-medium text-surface-900 text-sm truncate">Admin</p>
            <p className="text-xs text-surface-500 truncate">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1">
        {navItems.map(({ to, label, icon: Icon }) => {
          const active = location.pathname === to
          return (
            <Link
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                active
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-surface-600 hover:bg-surface-50 hover:text-surface-900'
              )}
            >
              <Icon size={18} />
              {label}
              {active && <ChevronRight size={14} className="ml-auto text-primary-400" />}
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <button
        onClick={logout}
        className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-surface-500 hover:bg-surface-50 hover:text-surface-700 transition-all w-full mt-auto"
      >
        <LogOut size={18} />
        Sign Out
      </button>
    </div>
  )

  return (
    <div className="flex h-screen bg-surface-50 overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 bg-white border-r border-surface-200 flex-col">
        <Sidebar />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <motion.div
            className="w-64 bg-white border-r border-surface-200"
            initial={{ x: -264 }}
            animate={{ x: 0 }}
            exit={{ x: -264 }}
          >
            <Sidebar mobile />
          </motion.div>
          <div className="flex-1 bg-black/30" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white border-b border-surface-200 h-16 flex items-center px-6 gap-4">
          <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-2 rounded-lg hover:bg-surface-100"
          >
            <Menu size={20} />
          </button>

          <div className="flex-1" />

          <div className="flex items-center gap-3 pl-3 border-l border-surface-200">
            <div className="w-8 h-8 bg-gradient-to-br from-red-100 to-orange-100 rounded-xl flex items-center justify-center font-semibold text-red-600 text-sm">
              A
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-medium text-surface-900 leading-tight">Administrator</p>
              <p className="text-xs text-surface-500">System Access</p>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="page-container py-8">
            <Outlet />
          </div>
        </main>
      </div>
      <ConfirmModal
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={handleLogout}
        title="Sign Out"
        message="Are you sure you want to sign out of the admin panel?"
        confirmText="Sign Out"
        type="danger"
      />
    </div>
  )
}
