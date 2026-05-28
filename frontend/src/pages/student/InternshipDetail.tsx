import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import {
  ArrowLeft, MapPin, Clock, Users, Calendar, Wifi, Building2,
  CheckCircle2, Send, XCircle, ExternalLink, Briefcase
} from 'lucide-react'
import { internshipsAPI, applicationsAPI } from '../../services/api'
import { useAuthStore } from '../../store/authStore'

export default function InternshipDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { isAuthenticated, user } = useAuthStore()
  const [showApplyModal, setShowApplyModal] = useState(false)
  const [coverLetter, setCoverLetter] = useState('')

  const { data: internship, isLoading } = useQuery({
    queryKey: ['internship', id],
    queryFn: () => internshipsAPI.get(parseInt(id!)).then(r => r.data),
  })

  const { data: myApplications } = useQuery({
    queryKey: ['my-applications'],
    queryFn: () => applicationsAPI.myApplications().then(r => r.data),
    enabled: isAuthenticated && user?.role === 'student',
  })

  const alreadyApplied = myApplications?.some((a: any) => a.internship_id === parseInt(id!))

  const applyMutation = useMutation({
    mutationFn: () => applicationsAPI.apply({
      internship_id: parseInt(id!),
      cover_letter: coverLetter,
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my-applications'] })
      toast.success('Application submitted!')
      setShowApplyModal(false)
    },
    onError: (err: any) => toast.error(err.response?.data?.detail || 'Application failed'),
  })

  if (isLoading) {
    return (
      <div className="page-container py-8">
        <div className="card h-96 shimmer-bg rounded-2xl" />
      </div>
    )
  }

  if (!internship) {
    return (
      <div className="page-container py-16 text-center">
        <p className="text-surface-500">Internship not found</p>
        <Link to="/internships" className="btn-primary mt-4">Back to Listings</Link>
      </div>
    )
  }

  const skills = JSON.parse(internship.skills_required || '[]')

  return (
    <div className="min-h-screen bg-surface-50">
      {/* Nav */}
      <div className="bg-white border-b border-surface-200 sticky top-0 z-30">
        <div className="page-container py-4 flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-surface-100 rounded-xl transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="font-semibold text-surface-900 truncate">{internship.title}</h1>
            <p className="text-sm text-surface-500">{internship.company?.name}</p>
          </div>
          {isAuthenticated && user?.role === 'student' && (
            alreadyApplied ? (
              <span className="badge-success flex items-center gap-1.5">
                <CheckCircle2 size={14} /> Applied
              </span>
            ) : (
              <button onClick={() => setShowApplyModal(true)} className="btn-primary">
                <Send size={16} /> Apply Now
              </button>
            )
          )}
          {!isAuthenticated && (
            <Link to={`/login`} className="btn-primary">
              Sign In to Apply
            </Link>
          )}
        </div>
      </div>

      <div className="page-container py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header */}
            <div className="card p-6">
              <div className="flex items-start gap-5">
                <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-accent-100 rounded-2xl flex items-center justify-center text-2xl font-bold text-primary-600 flex-shrink-0">
                  {internship.company?.name?.[0] || 'C'}
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-surface-900 mb-1">{internship.title}</h2>
                  <p className="text-surface-500 font-medium">{internship.company?.name}</p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {internship.is_remote && <span className="badge-success">🌐 Remote</span>}
                    {internship.is_hybrid && <span className="badge-surface">Hybrid</span>}
                    {internship.domain && <span className="badge-accent">{internship.domain}</span>}
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="card p-6">
              <h3 className="font-semibold text-surface-900 text-lg mb-4">About This Internship</h3>
              <p className="text-surface-600 leading-relaxed whitespace-pre-wrap">{internship.description}</p>
            </div>

            {/* Responsibilities */}
            {internship.responsibilities && (
              <div className="card p-6">
                <h3 className="font-semibold text-surface-900 text-lg mb-4">Responsibilities</h3>
                <p className="text-surface-600 leading-relaxed whitespace-pre-wrap">{internship.responsibilities}</p>
              </div>
            )}

            {/* Requirements */}
            {internship.requirements && (
              <div className="card p-6">
                <h3 className="font-semibold text-surface-900 text-lg mb-4">Requirements</h3>
                <p className="text-surface-600 leading-relaxed whitespace-pre-wrap">{internship.requirements}</p>
              </div>
            )}

            {/* Skills */}
            {skills.length > 0 && (
              <div className="card p-6">
                <h3 className="font-semibold text-surface-900 text-lg mb-4">Skills Required</h3>
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill: string) => (
                    <span key={skill} className="badge-primary">{skill}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            {/* Key Details */}
            <div className="card p-6 space-y-4">
              <h3 className="font-semibold text-surface-900">Internship Details</h3>
              <div className="space-y-3 text-sm">
                {internship.location && (
                  <div className="flex items-center gap-3 text-surface-600">
                    <MapPin size={16} className="text-surface-400 flex-shrink-0" />
                    <span>{internship.location}</span>
                  </div>
                )}
                {internship.duration_months && (
                  <div className="flex items-center gap-3 text-surface-600">
                    <Clock size={16} className="text-surface-400 flex-shrink-0" />
                    <span>{internship.duration_months} month{internship.duration_months > 1 ? 's' : ''}</span>
                  </div>
                )}
                {internship.openings && (
                  <div className="flex items-center gap-3 text-surface-600">
                    <Users size={16} className="text-surface-400 flex-shrink-0" />
                    <span>{internship.openings} opening{internship.openings > 1 ? 's' : ''}</span>
                  </div>
                )}
                {internship.deadline && (
                  <div className="flex items-center gap-3 text-orange-500">
                    <Calendar size={16} className="flex-shrink-0" />
                    <span>Deadline: {format(new Date(internship.deadline), 'PPP')}</span>
                  </div>
                )}
                {internship.start_date && (
                  <div className="flex items-center gap-3 text-surface-600">
                    <Calendar size={16} className="text-surface-400 flex-shrink-0" />
                    <span>Starts: {format(new Date(internship.start_date), 'PPP')}</span>
                  </div>
                )}
              </div>

              {internship.stipend_min && (
                <div className="bg-green-50 rounded-xl p-4 mt-2">
                  <p className="text-xs text-green-600 font-medium mb-1">Monthly Stipend</p>
                  <p className="text-xl font-bold text-green-700">
                    ₹{internship.stipend_min.toLocaleString()}
                    {internship.stipend_max && ` – ₹${internship.stipend_max.toLocaleString()}`}
                  </p>
                </div>
              )}
            </div>

            {/* Company Info */}
            {internship.company && (
              <div className="card p-6 space-y-3">
                <h3 className="font-semibold text-surface-900">About {internship.company.name}</h3>
                {internship.company.description && (
                  <p className="text-sm text-surface-500 line-clamp-3">{internship.company.description}</p>
                )}
                <div className="space-y-2 text-sm text-surface-600">
                  {internship.company.industry && <p>🏭 {internship.company.industry}</p>}
                  {internship.company.location && <p>📍 {internship.company.location}</p>}
                  {internship.company.size && <p>👥 {internship.company.size}</p>}
                  {internship.company.website && (
                    <a href={internship.company.website} target="_blank" className="flex items-center gap-1.5 text-primary-600 hover:underline">
                      <ExternalLink size={13} /> Visit website
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Apply CTA */}
            {isAuthenticated && user?.role === 'student' && !alreadyApplied && (
              <button onClick={() => setShowApplyModal(true)} className="btn-primary w-full justify-center py-3">
                <Send size={18} /> Apply Now
              </button>
            )}
            {alreadyApplied && (
              <div className="card p-5 text-center">
                <CheckCircle2 size={24} className="text-green-500 mx-auto mb-2" />
                <p className="font-medium text-surface-900 text-sm">Application Submitted</p>
                <Link to="/student/applications" className="text-xs text-primary-600 mt-1 inline-block">Track status →</Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      <AnimatePresence>
        {showApplyModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowApplyModal(false)}
            />
            <motion.div
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <div className="p-6 border-b border-surface-100 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-surface-900">Apply for Internship</h2>
                  <p className="text-surface-500 text-sm mt-0.5">{internship.title} at {internship.company?.name}</p>
                </div>
                <button onClick={() => setShowApplyModal(false)} className="text-surface-400 hover:text-surface-600">
                  <XCircle size={22} />
                </button>
              </div>

              <div className="p-6 space-y-5">
                <div>
                  <label className="label">Cover Letter (optional)</label>
                  <textarea
                    value={coverLetter}
                    onChange={e => setCoverLetter(e.target.value)}
                    rows={6}
                    className="input resize-none"
                    placeholder="Tell the company why you're a great fit for this role, what relevant experience you have, and what you hope to learn..."
                  />
                </div>

                <div className="bg-surface-50 rounded-xl p-4 text-sm text-surface-600">
                  <p className="font-medium text-surface-800 mb-1">Your profile will be shared</p>
                  <p className="text-xs">Skills, education, resume, and contact details from your profile will be visible to the company.</p>
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setShowApplyModal(false)} className="btn-secondary flex-1">Cancel</button>
                  <button
                    onClick={() => applyMutation.mutate()}
                    disabled={applyMutation.isPending}
                    className="btn-primary flex-1 justify-center"
                  >
                    {applyMutation.isPending ? (
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Submitting...
                      </span>
                    ) : <><Send size={16} /> Submit Application</>}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
