import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import { Calendar, Video, Plus, ExternalLink, Clock, XCircle, Users } from 'lucide-react'
import { interviewsAPI, applicationsAPI } from '../../services/api'

export default function CompanyInterviews() {
  const qc = useQueryClient()
  const [showSchedule, setShowSchedule] = useState(false)
  const [scheduleForm, setScheduleForm] = useState({
    application_id: 0,
    scheduled_at: '',
    duration_minutes: 30,
    google_meet_link: '',
    notes: ''
  })

  const { data: interviews, isLoading } = useQuery({
    queryKey: ['company-interviews'],
    queryFn: () => interviewsAPI.companyList().then(r => r.data),
  })

  const { data: applications } = useQuery({
    queryKey: ['company-applications'],
    queryFn: () => applicationsAPI.allCompany().then(r => r.data),
  })

  // Shortlisted apps that don't yet have an interview
  const schedulableApps = (applications || []).filter((a: any) =>
    ['shortlisted', 'reviewing'].includes(a.status)
  )

  const scheduleMutation = useMutation({
    mutationFn: (data: any) => interviewsAPI.schedule({
      application_id: Number(data.application_id),
      scheduled_at: data.scheduled_at,
      duration_minutes: data.duration_minutes,
      google_meet_link: data.google_meet_link || null,
      notes: data.notes
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['company-interviews'] })
      toast.success('Interview scheduled! Email sent to candidate.')
      setShowSchedule(false)
      setScheduleForm({ application_id: 0, scheduled_at: '', duration_minutes: 30, google_meet_link: '', notes: '' })
    },
    onError: (err: any) => toast.error(err.response?.data?.detail || 'Failed to schedule'),
  })

  const completeMutation = useMutation({
    mutationFn: (id: number) => interviewsAPI.update(id, { is_completed: true }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['company-interviews'] })
      toast.success('Interview marked as completed')
    },
  })

  const upcoming = (interviews || []).filter((i: any) => !i.is_completed)
  const completed = (interviews || []).filter((i: any) => i.is_completed)

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Interviews</h1>
          <p className="text-surface-500 mt-1">{upcoming.length} upcoming · {completed.length} completed</p>
        </div>
        <button onClick={() => setShowSchedule(true)} className="btn-primary">
          <Plus size={18} /> Schedule Interview
        </button>
      </div>

      {/* Upcoming Interviews */}
      <div>
        <h2 className="font-semibold text-surface-700 text-sm uppercase tracking-wide mb-4">Upcoming</h2>
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => <div key={i} className="card h-20 shimmer-bg rounded-2xl" />)}
          </div>
        ) : upcoming.length === 0 ? (
          <div className="card p-12 text-center">
            <Calendar size={40} className="text-surface-200 mx-auto mb-3" />
            <p className="text-surface-500 text-sm">No upcoming interviews. Shortlist candidates to schedule meetings.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {upcoming.map((interview: any) => (
              <InterviewCard
                key={interview.id}
                interview={interview}
                applications={applications}
                onComplete={() => completeMutation.mutate(interview.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Completed */}
      {completed.length > 0 && (
        <div>
          <h2 className="font-semibold text-surface-700 text-sm uppercase tracking-wide mb-4">Completed</h2>
          <div className="space-y-3">
            {completed.map((interview: any) => (
              <InterviewCard
                key={interview.id}
                interview={interview}
                applications={applications}
                completed
              />
            ))}
          </div>
        </div>
      )}

      {/* Schedule Modal */}
      <AnimatePresence>
        {showSchedule && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowSchedule(false)}
            />
            <motion.div
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
            >
              <div className="p-6 border-b border-surface-100 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-surface-900">Schedule Google Meet Interview</h2>
                  <p className="text-surface-500 text-sm mt-0.5">A meeting link will be auto-generated and emailed</p>
                </div>
                <button onClick={() => setShowSchedule(false)} className="text-surface-400 hover:text-surface-600">
                  <XCircle size={22} />
                </button>
              </div>

              <div className="p-6 space-y-5 overflow-y-auto max-h-[70vh]">
                <div>
                  <label className="label">Select Applicant</label>
                  <select
                    value={scheduleForm.application_id}
                    onChange={e => setScheduleForm(f => ({ ...f, application_id: e.target.value }))}
                    className="input"
                  >
                    <option value="">Choose applicant...</option>
                    {schedulableApps.map((app: any) => (
                      <option key={app.id} value={app.id}>
                        {app.student?.first_name} {app.student?.last_name} – {app.internship?.title}
                      </option>
                    ))}
                  </select>
                  {schedulableApps.length === 0 && (
                    <p className="text-xs text-orange-500 mt-1">Shortlist candidates from Applications tab first</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Date & Time</label>
                    <input
                      type="datetime-local"
                      value={scheduleForm.scheduled_at}
                      onChange={e => setScheduleForm(f => ({ ...f, scheduled_at: e.target.value }))}
                      className="input"
                      min={new Date().toISOString().slice(0, 16)}
                    />
                  </div>
                  <div>
                    <label className="label">Duration (minutes)</label>
                    <select
                      value={scheduleForm.duration_minutes}
                      onChange={e => setScheduleForm(f => ({ ...f, duration_minutes: +e.target.value }))}
                      className="input"
                    >
                      <option value={15}>15 minutes</option>
                      <option value={30}>30 minutes</option>
                      <option value={45}>45 minutes</option>
                      <option value={60}>1 hour</option>
                      <option value={90}>1.5 hours</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="label">Notes (optional)</label>
                  <textarea
                    value={scheduleForm.notes}
                    onChange={e => setScheduleForm(f => ({ ...f, notes: e.target.value }))}
                    className="input resize-none"
                    rows={3}
                    placeholder="Interview agenda, topics to cover, preparation tips..."
                  />
                </div>

                <div className="space-y-1">
                  <label className="label">Custom Google Meet Link (Optional)</label>
                  <input
                    type="url"
                    value={scheduleForm.google_meet_link}
                    onChange={e => setScheduleForm(f => ({ ...f, google_meet_link: e.target.value }))}
                    className="input"
                    placeholder="https://meet.google.com/..."
                  />
                  <p className="text-[10px] text-surface-400">If left blank, a link will be auto-generated.</p>
                </div>

                <div className="bg-blue-50 rounded-xl p-4 flex items-start gap-3">
                  <Video size={18} className="text-blue-500 flex-shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium text-blue-800">Google Meet Integration</p>
                    <p className="text-blue-600 text-xs mt-0.5">The candidate will receive an email with the meeting link and time details.</p>
                  </div>
                </div>

                <div className="flex gap-3 pt-1">
                  <button onClick={() => setShowSchedule(false)} className="btn-secondary flex-1">Cancel</button>
                  <button
                    onClick={() => {
                      if (!scheduleForm.application_id || !scheduleForm.scheduled_at) {
                        toast.error('Please fill all required fields')
                        return
                      }
                      scheduleMutation.mutate(scheduleForm)
                    }}
                    disabled={scheduleMutation.isPending}
                    className="btn-primary flex-1 justify-center"
                  >
                    {scheduleMutation.isPending ? (
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Scheduling...
                      </span>
                    ) : 'Schedule & Notify'}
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

function InterviewCard({ interview, applications, onComplete, completed }: any) {
  const app = (applications || []).find((a: any) => a.id === interview.application_id)
  const isPast = interview.scheduled_at && new Date(interview.scheduled_at) < new Date()

  return (
    <motion.div
      className={`card p-5 ${completed ? 'opacity-60' : ''}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: completed ? 0.6 : 1, y: 0 }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <Video size={18} className="text-blue-600" />
          </div>
          <div>
            <p className="font-semibold text-surface-900">
              {app?.student?.first_name} {app?.student?.last_name}
            </p>
            <p className="text-sm text-surface-500">{app?.internship?.title}</p>
            {interview.scheduled_at && (
              <div className="flex items-center gap-2 mt-2 text-sm">
                <Calendar size={13} className="text-surface-400" />
                <span className="text-surface-600">{format(new Date(interview.scheduled_at), 'PPP')}</span>
                <Clock size={13} className="text-surface-400 ml-1" />
                <span className="text-surface-600">{format(new Date(interview.scheduled_at), 'p')}</span>
                <span className="text-surface-400">· {interview.duration_minutes}min</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {interview.google_meet_link && (
            <a
              href={interview.google_meet_link}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary text-xs py-2 px-3"
            >
              <Video size={14} /> Join Meet
            </a>
          )}
          {!completed && isPast && (
            <button onClick={onComplete} className="btn-secondary text-xs py-2 px-3">
              Mark Done
            </button>
          )}
          {completed && (
            <span className="badge-success">Completed</span>
          )}
        </div>
      </div>

      {interview.notes && (
        <div className="mt-3 ml-14 text-sm text-surface-500 bg-surface-50 rounded-lg px-3 py-2">
          {interview.notes}
        </div>
      )}
    </motion.div>
  )
}
