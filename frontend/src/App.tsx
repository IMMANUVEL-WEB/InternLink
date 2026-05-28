import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from './store/authStore'

// Pages
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'

// Admin pages
import AdminLayout from './components/admin/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'

// Company pages
import CompanyLayout from './components/company/CompanyLayout'
import CompanyDashboard from './pages/company/CompanyDashboard'
import CompanyInternships from './pages/company/CompanyInternships'
import CreateInternship from './pages/company/CreateInternship'
import CompanyApplications from './pages/company/CompanyApplications'
import CompanyInterviews from './pages/company/CompanyInterviews'
import CompanyProfile from './pages/company/CompanyProfile'

// Student pages
import StudentLayout from './components/student/StudentLayout'
import StudentDashboard from './pages/student/StudentDashboard'
import BrowseInternships from './pages/student/BrowseInternships'
import InternshipDetail from './pages/student/InternshipDetail'
import StudentApplications from './pages/student/StudentApplications'
import StudentInterviews from './pages/student/StudentInterviews'
import StudentProfile from './pages/student/StudentProfile'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000 },
  },
})

function ProtectedRoute({ children, role }: { children: React.ReactNode; role?: string }) {
  const { isAuthenticated, user } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (role && user?.role !== role) return <Navigate to="/" replace />
  return <>{children}</>
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuthStore()
  if (isAuthenticated) {
    if (user?.role === 'company') return <Navigate to="/company/dashboard" replace />
    if (user?.role === 'student') return <Navigate to="/student/dashboard" replace />
    if (user?.role === 'admin') return <Navigate to="/admin/dashboard" replace />
    return <Navigate to="/" replace />
  }
  return <>{children}</>
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={
            <PublicRoute>
              <LoginPage />
            </PublicRoute>
          } />
          <Route path="/register" element={
            <PublicRoute>
              <RegisterPage />
            </PublicRoute>
          } />
          <Route path="/internships" element={<BrowseInternships />} />
          <Route path="/internships/:id" element={<InternshipDetail />} />

          {/* Admin routes */}
          <Route path="/admin" element={
            <ProtectedRoute role="admin">
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
          </Route>

          {/* Company routes */}
          <Route path="/company" element={
            <ProtectedRoute role="company">
              <CompanyLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard"    element={<CompanyDashboard />} />
            <Route path="internships"  element={<CompanyInternships />} />
            <Route path="internships/new" element={<CreateInternship />} />
            <Route path="applications" element={<CompanyApplications />} />
            <Route path="interviews"   element={<CompanyInterviews />} />
            <Route path="profile"      element={<CompanyProfile />} />
          </Route>

          {/* Student routes */}
          <Route path="/student" element={
            <ProtectedRoute role="student">
              <StudentLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard"    element={<StudentDashboard />} />
            <Route path="internships"  element={<BrowseInternships />} />
            <Route path="applications" element={<StudentApplications />} />
            <Route path="interviews"   element={<StudentInterviews />} />
            <Route path="profile"      element={<StudentProfile />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            borderRadius: '12px',
            padding: '12px 16px',
            fontSize: '14px',
            fontFamily: 'DM Sans, system-ui, sans-serif',
            boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
          },
          success: { iconTheme: { primary: '#22c55e', secondary: 'white' } },
          error:   { iconTheme: { primary: '#ef4444', secondary: 'white' } },
        }}
      />
    </QueryClientProvider>
  )
}
