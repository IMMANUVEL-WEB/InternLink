import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { Briefcase, Building2, Users, Eye, EyeOff, Shield } from 'lucide-react'
import { authAPI } from '../../services/api'
import { useAuthStore } from '../../store/authStore'

const schema = z.object({
  email:    z.string().email('Valid email required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})
type FormData = z.infer<typeof schema>

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { setAuth, isAuthenticated, user } = useAuthStore()

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'company') navigate('/company/dashboard', { replace: true })
      else if (user.role === 'student') navigate('/student/dashboard', { replace: true })
      else if (user.role === 'admin') navigate('/admin/dashboard', { replace: true })
    }
  }, [isAuthenticated, user, navigate])

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    try {
      const res = await authAPI.loginCompany(data)
      const { access_token, role, user_id } = res.data

      const meRes = await authAPI.getMe(access_token)
      setAuth({ ...meRes.data, id: user_id }, access_token)

      toast.success('Welcome back!')
      const options = { replace: true }
      if (role === 'company') navigate('/company/dashboard', options)
      else if (role === 'student') navigate('/student/dashboard', options)
      else if (role === 'admin') navigate('/admin/dashboard', options)
      else navigate('/', options)
    } catch (err: any) {
      const message = err.response?.data?.detail || err.message || 'Login failed. Please check your credentials.'
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50 flex items-center justify-center p-4">
      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-accent-500 rounded-xl flex items-center justify-center">
            <Briefcase size={18} className="text-white" />
          </div>
          <span className="font-bold text-xl text-surface-900">InternLink</span>
        </Link>

        <div className="card p-8">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold text-surface-900 mb-1">Welcome back</h1>
            <p className="text-surface-500 text-sm">Sign in to your account</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="label">Email address</label>
              <input
                {...register('email')}
                type="email"
                placeholder="you@company.com"
                className="input"
              />
              {errors.email && <p className="text-danger-500 text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="input pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-600"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-danger-500 text-xs mt-1">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center py-3"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm text-surface-500 mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary-600 font-medium hover:underline">Create account</Link>
          </p>
        </div>

        {/* Demo Credentials */}
        {/* <div className="mt-4 card p-4">
          <p className="text-xs font-medium text-surface-500 mb-3 uppercase tracking-wide">Demo Credentials</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-surface-50 rounded-lg p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <Building2 size={14} className="text-primary-500" />
                <span className="text-xs font-medium text-surface-700">Company</span>
              </div>
              <p className="text-xs text-surface-500">company@demo.com</p>
              <p className="text-xs text-surface-500">password123</p>
            </div>
            <div className="bg-surface-50 rounded-lg p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <Users size={14} className="text-accent-500" />
                <span className="text-xs font-medium text-surface-700">Student</span>
              </div>
              <p className="text-xs text-surface-500">student@demo.com</p>
              <p className="text-xs text-surface-500">password123</p>
            </div>
            <div className="bg-surface-50 rounded-lg p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <Shield size={14} className="text-red-500" />
                <span className="text-xs font-medium text-surface-700">Admin</span>
              </div>
              <p className="text-xs text-surface-500">admin@internlink.com</p>
              <p className="text-xs text-surface-500">admin123</p>
            </div>
          </div>
        </div> */}
      </motion.div>
    </div>
  )
}
