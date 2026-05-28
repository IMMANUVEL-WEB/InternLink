import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { Briefcase, Building2, Users, Eye, EyeOff } from 'lucide-react'
import { authAPI } from '../../services/api'
import { useAuthStore } from '../../store/authStore'

const companySchema = z.object({
  email:        z.string().email(),
  password:     z.string().min(6, 'Min 6 characters'),
  company_name: z.string().min(2, 'Company name required'),
  industry:     z.string().optional(),
  website:      z.string().optional(),
  location:     z.string().optional(),
})

const studentSchema = z.object({
  email:      z.string().email(),
  password:   z.string().min(6, 'Min 6 characters'),
  first_name: z.string().min(1, 'First name required'),
  last_name:  z.string().min(1, 'Last name required'),
  college:    z.string().optional(),
  degree:     z.string().optional(),
  major:      z.string().optional(),
})

type CompanyForm = z.infer<typeof companySchema>
type StudentForm = z.infer<typeof studentSchema>

export default function RegisterPage() {
  const [searchParams] = useSearchParams()
  const [role, setRole] = useState<'company' | 'student'>(
    (searchParams.get('role') as any) || 'student'
  )
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { setAuth, isAuthenticated, user } = useAuthStore()

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'company') navigate('/company/dashboard', { replace: true })
      else if (user.role === 'student') navigate('/student/dashboard', { replace: true })
    }
  }, [isAuthenticated, user, navigate])

  const companyForm = useForm<CompanyForm>({ resolver: zodResolver(companySchema) })
  const studentForm = useForm<StudentForm>({ resolver: zodResolver(studentSchema) })

  const handleCompanySubmit = async (data: CompanyForm) => {
    setLoading(true)
    try {
      const res = await authAPI.registerCompany(data)
      const { access_token, user_id } = res.data
      const meRes = await authAPI.getMe(access_token)
      setAuth({ ...meRes.data, id: user_id }, access_token)
      toast.success('Company registered!')
      navigate('/company/dashboard', { replace: true })
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Registration failed')
    } finally { setLoading(false) }
  }

  const handleStudentSubmit = async (data: StudentForm) => {
    setLoading(true)
    try {
      const res = await authAPI.registerStudent(data)
      const { access_token, user_id } = res.data
      const meRes = await authAPI.getMe(access_token)
      setAuth({ ...meRes.data, id: user_id }, access_token)
      toast.success('Welcome to InternLink!')
      navigate('/student/dashboard', { replace: true })
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Registration failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50 flex items-center justify-center p-4 py-12">
      <motion.div
        className="w-full max-w-lg"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Link to="/" className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-accent-500 rounded-xl flex items-center justify-center">
            <Briefcase size={18} className="text-white" />
          </div>
          <span className="font-bold text-xl text-surface-900">InternLink</span>
        </Link>

        <div className="card p-8">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold text-surface-900 mb-1">Create your account</h1>
            <p className="text-surface-500 text-sm">Join thousands of companies and students</p>
          </div>

          {/* Role Toggle */}
          <div className="flex bg-surface-100 rounded-xl p-1 mb-6">
            <button
              onClick={() => setRole('student')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
                role === 'student' ? 'bg-white shadow-sm text-primary-700' : 'text-surface-500 hover:text-surface-700'
              }`}
            >
              <Users size={16} /> I'm a Student
            </button>
            <button
              onClick={() => setRole('company')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
                role === 'company' ? 'bg-white shadow-sm text-primary-700' : 'text-surface-500 hover:text-surface-700'
              }`}
            >
              <Building2 size={16} /> I'm a Company
            </button>
          </div>

          <AnimatePresence mode="wait">
            {role === 'student' ? (
              <motion.form
                key="student"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                onSubmit={studentForm.handleSubmit(handleStudentSubmit)}
                className="space-y-4"
              >
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">First Name</label>
                    <input {...studentForm.register('first_name')} className="input" placeholder="John" />
                    {studentForm.formState.errors.first_name && (
                      <p className="text-danger-500 text-xs mt-1">{studentForm.formState.errors.first_name.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="label">Last Name</label>
                    <input {...studentForm.register('last_name')} className="input" placeholder="Doe" />
                  </div>
                </div>
                <div>
                  <label className="label">Email</label>
                  <input {...studentForm.register('email')} type="email" className="input" placeholder="john@college.edu" />
                  {studentForm.formState.errors.email && (
                    <p className="text-danger-500 text-xs mt-1">{studentForm.formState.errors.email.message}</p>
                  )}
                </div>
                <div>
                  <label className="label">Password</label>
                  <div className="relative">
                    <input {...studentForm.register('password')} type={showPassword ? 'text' : 'password'} className="input pr-10" placeholder="••••••••" />
                    <button type="button" onClick={() => setShowPassword(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400">
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {studentForm.formState.errors.password && (
                    <p className="text-danger-500 text-xs mt-1">{studentForm.formState.errors.password.message}</p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">College (optional)</label>
                    <input {...studentForm.register('college')} className="input" placeholder="MIT" />
                  </div>
                  <div>
                    <label className="label">Major (optional)</label>
                    <input {...studentForm.register('major')} className="input" placeholder="Computer Science" />
                  </div>
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 mt-2">
                  {loading ? <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Creating account...</span> : 'Create Student Account'}
                </button>
              </motion.form>
            ) : (
              <motion.form
                key="company"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                onSubmit={companyForm.handleSubmit(handleCompanySubmit)}
                className="space-y-4"
              >
                <div>
                  <label className="label">Company Name</label>
                  <input {...companyForm.register('company_name')} className="input" placeholder="Acme Corp" />
                  {companyForm.formState.errors.company_name && (
                    <p className="text-danger-500 text-xs mt-1">{companyForm.formState.errors.company_name.message}</p>
                  )}
                </div>
                <div>
                  <label className="label">Work Email</label>
                  <input {...companyForm.register('email')} type="email" className="input" placeholder="hr@company.com" />
                  {companyForm.formState.errors.email && (
                    <p className="text-danger-500 text-xs mt-1">{companyForm.formState.errors.email.message}</p>
                  )}
                </div>
                <div>
                  <label className="label">Password</label>
                  <div className="relative">
                    <input {...companyForm.register('password')} type={showPassword ? 'text' : 'password'} className="input pr-10" placeholder="••••••••" />
                    <button type="button" onClick={() => setShowPassword(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400">
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Industry</label>
                    <input {...companyForm.register('industry')} className="input" placeholder="Technology" />
                  </div>
                  <div>
                    <label className="label">Location</label>
                    <input {...companyForm.register('location')} className="input" placeholder="Bangalore, India" />
                  </div>
                </div>
                <div>
                  <label className="label">Website (optional)</label>
                  <input {...companyForm.register('website')} className="input" placeholder="https://company.com" />
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 mt-2">
                  {loading ? <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Creating account...</span> : 'Register Company'}
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          <p className="text-center text-sm text-surface-500 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
