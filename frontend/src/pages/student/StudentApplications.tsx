import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import { FileText, MapPin, Clock, ArrowRight, Trash2, CheckCircle2, Calendar } from 'lucide-react'
import { applicationsAPI } from '../../services/api'

const STATUS_MAP: Record<string, { label: string; color: string; icon: string }> = {
  pending:              { label: 'Pending',             color: 'bg-yellow-100 text-yellow-800', icon: '⏳' },
  reviewing:            { label: 'Under Review',        color: 'bg-blue-100 text-blue-800',    icon: '🔍' },
  shortlisted:          { label: 'Shortlisted!',        color: 'bg-purple-100 text-purple-800', icon: '⭐' },
  interview_scheduled:  { label: 'Interview Scheduled', color: 'bg-indigo-100 text-indigo-800', icon: '📅' },
  selected:             { label: 'Selected! 🎉',        color: 'bg-green-100 text-green-800',   icon: '✅' },
  rejected:             { label: 'Not Selected',        color: 'bg-red-100 text-red-800',       icon: '❌' },
  withdrawn:            { label: 'Withdrawn',           color: 'bg-gray-100 text-gray-600',     icon: '↩' },
}

export default function StudentApplications() {
  const qc = useQueryClient()
  const [filter, setFilter] = useState('all')

  const { data: applications, isLoading } = useQuery({
    queryKey: ['my-applications'],
    queryFn: () => applicationsAPI.myApplications().then(r => r.data),
  })

  const withdrawMutation = useMutation({
    mutationFn: (id: number) => applicationsAPI.withdraw(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my-applications'] })
      toast.success('Application withdrawn')
    },
    onError: (err: any) => toast.error(err.response?.data?.detail || 'Cannot withdraw at this stage'),
  })

  const filtered = filter === 'all'
    ? applications || []
    : (applications || []).filter((a: any) => a.status === filter)

  const counts = (applications || []).reduce((acc: any, a: any) => {
    acc[a.status] = (acc[a.status] || 0) + 1
    return acc
  }, {})

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="page-title">My Applications</h1>
        <p className="text-surface-500 mt-1">{applications?.length || 0} total applications</p>
      </div>

      {/* Status Filters */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`badge ${filter === 'all' ? 'bg-primary-600 text-white' : 'badge-surface'} cursor-pointer`}
        >
          All ({applications?.length || 0})
        </button>
        {Object.entries(STATUS_MAP).map(([key, { label, icon }]) => {
          if (!counts[key]) return null
          return (
            <button
              key={key}
              onClick={() => setFilter(filter === key ? 'all' : key)}
              className={`badge cursor-pointer ${filter === key ? 'bg-primary-600 text-white' : 'badge-surface'}`}
            >
              {icon} {label} ({counts[key]})
            </button>
          )
        })}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => <div key={i} className="card h-28 shimmer-bg rounded-2xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-16 text-center">
          <FileText size={48} className="text-surface-200 mx-auto mb-4" />
          <h3 className="font-semibold text-surface-700 mb-2">No applications yet</h3>
          <p className="text-surface-400 text-sm mb-6">Start applying to internships to see them here.</p>
          <Link to="/internships" className="btn-primary">Browse Internships</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((app: any, idx: number) => {
            const statusInfo = STATUS_MAP[app.status] || { label: app.status, color: 'badge-surface', icon: '' }
            return (
              <motion.div
                key={app.id}
                className="card p-5 hover:shadow-card-hover transition-all"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06 }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary-100 to-accent-100 rounded-2xl flex items-center justify-center font-bold text-primary-600 flex-shrink-0">
                      {app.internship?.company?.name?.[0] || 'C'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-surface-900 truncate">{app.internship?.title}</h3>
                      <p className="text-sm text-surface-500 mb-2">{app.internship?.company?.name}</p>
                      <div className="flex flex-wrap gap-3 text-xs text-surface-400">
                        <span className="flex items-center gap-1">
                          <Calendar size={11} />
                          Applied {format(new Date(app.applied_at), 'PPP')}
                        </span>
                        {app.internship?.location && (
                          <span className="flex items-center gap-1">
                            <MapPin size={11} /> {app.internship.location}
                          </span>
                        )}
                        {app.internship?.duration_months && (
                          <span className="flex items-center gap-1">
                            <Clock size={11} /> {app.internship.duration_months}mo
                          </span>
                        )}
                      </div>

                      {app.status === 'selected' && (
                        <div className="mt-3 bg-green-50 border border-green-200 rounded-xl p-3 flex items-center gap-2">
                          <CheckCircle2 size={16} className="text-green-500 flex-shrink-0" />
                          <p className="text-sm text-green-700 font-medium">Congratulations! You've been selected 🎉</p>
                        </div>
                      )}

                      {app.company_notes && app.status !== 'selected' && (
                        <div className="mt-3 bg-surface-50 rounded-xl p-3 text-sm text-surface-600">
                          <span className="font-medium">Note: </span>{app.company_notes}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-3 flex-shrink-0">
                    <span className={`badge ${statusInfo.color}`}>
                      {statusInfo.icon} {statusInfo.label}
                    </span>

                    <div className="flex items-center gap-2">
                      <Link
                        to={`/internships/${app.internship_id}`}
                        className="btn-ghost text-xs py-1.5 px-3"
                      >
                        View <ArrowRight size={12} />
                      </Link>
                      {['pending', 'reviewing'].includes(app.status) && (
                        <button
                          onClick={() => {
                            if (confirm('Withdraw this application?')) withdrawMutation.mutate(app.id)
                          }}
                          className="p-1.5 rounded-lg hover:bg-danger-100 text-surface-400 hover:text-danger-500 transition-all"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
