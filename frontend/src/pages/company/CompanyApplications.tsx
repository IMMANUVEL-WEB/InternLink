import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import {
  Search, Filter, Eye, ChevronDown, GraduationCap,
  FileText, Github, Linkedin, Globe, Calendar, CheckCircle, XCircle, Star
} from 'lucide-react'
import { applicationsAPI, internshipsAPI } from '../../services/api'

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'reviewing', label: 'Reviewing', color: 'bg-blue-100 text-blue-800' },
  { value: 'shortlisted', label: 'Shortlisted', color: 'bg-purple-100 text-purple-800' },
  { value: 'interview_scheduled', label: 'Interview Scheduled', color: 'bg-indigo-100 text-indigo-800' },
  { value: 'selected', label: 'Selected ✓', color: 'bg-green-100 text-green-800' },
  { value: 'rejected', label: 'Rejected', color: 'bg-red-100 text-red-800' },
]

export default function CompanyApplications() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [selectedApp, setSelectedApp] = useState<any>(null)

  const { data: applications, isLoading } = useQuery({
    queryKey: ['company-applications'],
    queryFn: () => applicationsAPI.allCompany().then(r => r.data),
  })

  const statusMutation = useMutation({
    mutationFn: ({ id, status, notes }: any) => applicationsAPI.updateStatus(id, { status, company_notes: notes }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['company-applications'] })
      qc.invalidateQueries({ queryKey: ['company-stats'] })
      toast.success('Application status updated')
      setSelectedApp(null)
    },
    onError: () => toast.error('Failed to update status'),
  })

  const filtered = (applications || []).filter((a: any) => {
    const name = `${a.student?.first_name} ${a.student?.last_name}`.toLowerCase()
    const title = a.internship?.title?.toLowerCase() || ''
    const matchSearch = !search || name.includes(search.toLowerCase()) || title.includes(search.toLowerCase())
    const matchStatus = !filterStatus || a.status === filterStatus
    return matchSearch && matchStatus
  })

  const statusClass = (s: string) => STATUS_OPTIONS.find(o => o.value === s)?.color || 'bg-gray-100 text-gray-600'

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="page-title">Applications</h1>
        <p className="text-surface-500 mt-1">{filtered.length} applications</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-surface-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by student or internship..."
            className="input pl-10"
          />
        </div>
        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          className="input w-auto min-w-44"
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-surface-50 border-b border-surface-100">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-surface-500 uppercase tracking-wide">Applicant</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-surface-500 uppercase tracking-wide">Internship</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-surface-500 uppercase tracking-wide">Applied</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-surface-500 uppercase tracking-wide">Status</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-surface-500 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-50">
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(5)].map((_, j) => (
                      <td key={j} className="px-5 py-4"><div className="h-4 shimmer-bg rounded" /></td>
                    ))}
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-16 text-center text-surface-400">
                    No applications found
                  </td>
                </tr>
              ) : filtered.map((app: any) => (
                <motion.tr
                  key={app.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="hover:bg-surface-50 transition-colors"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-gradient-to-br from-primary-100 to-accent-100 rounded-xl flex items-center justify-center text-sm font-bold text-primary-600 flex-shrink-0">
                        {app.student?.first_name?.[0]}{app.student?.last_name?.[0]}
                      </div>
                      <div>
                        <p className="font-medium text-surface-900 text-sm">
                          {app.student?.first_name} {app.student?.last_name}
                        </p>
                        <p className="text-xs text-surface-500">{app.student?.college || 'N/A'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-sm font-medium text-surface-900">{app.internship?.title}</p>
                    <p className="text-xs text-surface-500">{app.internship?.location}</p>
                  </td>
                  <td className="px-5 py-4 text-sm text-surface-500">
                    {format(new Date(app.applied_at), 'MMM d, yyyy')}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`badge ${statusClass(app.status)}`}>
                      {app.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <button
                      onClick={() => setSelectedApp(app)}
                      className="btn-ghost text-xs py-1.5 px-3"
                    >
                      <Eye size={14} /> Review
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Application Detail Modal */}
      <AnimatePresence>
        {selectedApp && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSelectedApp(null)}
            />
            <motion.div
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
            >
              <div className="p-6 border-b border-surface-100 flex items-start justify-between sticky top-0 bg-white rounded-t-2xl z-10">
                <div>
                  <h2 className="text-xl font-bold text-surface-900">
                    {selectedApp.student?.first_name} {selectedApp.student?.last_name}
                  </h2>
                  <p className="text-surface-500 text-sm mt-0.5">Applied for: {selectedApp.internship?.title}</p>
                </div>
                <button onClick={() => setSelectedApp(null)} className="text-surface-400 hover:text-surface-600 p-1 rounded-lg hover:bg-surface-100">
                  <XCircle size={22} />
                </button>
              </div>

              <div className="p-6 space-y-5">
                {/* Student Info */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="bg-surface-50 rounded-xl p-4 space-y-2">
                    <p className="font-semibold text-surface-700 flex items-center gap-2"><GraduationCap size={15} />Education</p>
                    <p className="text-surface-600">{selectedApp.student?.college || 'N/A'}</p>
                    <p className="text-surface-500">{selectedApp.student?.degree} – {selectedApp.student?.major}</p>
                    {selectedApp.student?.gpa && <p className="text-surface-500">GPA: {selectedApp.student.gpa}</p>}
                  </div>
                  <div className="bg-surface-50 rounded-xl p-4 space-y-2">
                    <p className="font-semibold text-surface-700">Links</p>
                    {selectedApp.student?.resume_url && (
                      <a href={selectedApp.student.resume_url} target="_blank" className="flex items-center gap-1.5 text-primary-600 hover:underline text-xs">
                        <FileText size={14} /> Resume
                      </a>
                    )}
                    {selectedApp.student?.github_url && (
                      <a href={selectedApp.student.github_url} target="_blank" className="flex items-center gap-1.5 text-primary-600 hover:underline text-xs">
                        <Github size={14} /> GitHub
                      </a>
                    )}
                    {selectedApp.student?.linkedin_url && (
                      <a href={selectedApp.student.linkedin_url} target="_blank" className="flex items-center gap-1.5 text-primary-600 hover:underline text-xs">
                        <Linkedin size={14} /> LinkedIn
                      </a>
                    )}
                    {selectedApp.student?.portfolio_url && (
                      <a href={selectedApp.student.portfolio_url} target="_blank" className="flex items-center gap-1.5 text-primary-600 hover:underline text-xs">
                        <Globe size={14} /> Portfolio
                      </a>
                    )}
                  </div>
                </div>

                {/* Skills */}
                {selectedApp.student?.skills && (
                  <div>
                    <p className="text-sm font-semibold text-surface-700 mb-2">Skills</p>
                    <div className="flex flex-wrap gap-1.5">
                      {JSON.parse(selectedApp.student.skills || '[]').map((s: string) => (
                        <span key={s} className="badge-primary">{s}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Cover Letter */}
                {selectedApp.cover_letter && (
                  <div>
                    <p className="text-sm font-semibold text-surface-700 mb-2">Cover Letter</p>
                    <div className="bg-surface-50 rounded-xl p-4 text-sm text-surface-600 leading-relaxed whitespace-pre-wrap">
                      {selectedApp.cover_letter}
                    </div>
                  </div>
                )}

                {/* Status Update */}
                <div className="border-t border-surface-100 pt-5">
                  <p className="text-sm font-semibold text-surface-700 mb-3">Update Status</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {STATUS_OPTIONS.map(option => (
                      <button
                        key={option.value}
                        onClick={() => statusMutation.mutate({ id: selectedApp.id, status: option.value })}
                        disabled={statusMutation.isPending || selectedApp.status === option.value}
                        className={`px-3 py-2 rounded-xl text-xs font-medium transition-all border ${
                          selectedApp.status === option.value
                            ? `${option.color} border-transparent opacity-80 cursor-default`
                            : 'border-surface-200 hover:border-primary-300 hover:bg-primary-50 text-surface-600'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
