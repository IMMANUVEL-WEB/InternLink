import { useQuery } from '@tanstack/react-query'
import { format } from 'date-fns'
import { motion } from 'framer-motion'
import { Video, Calendar, Clock, CheckCircle2, ExternalLink, Info } from 'lucide-react'
import { interviewsAPI, applicationsAPI } from '../../services/api'

export default function StudentInterviews() {
  const { data: interviews, isLoading } = useQuery({
    queryKey: ['my-interviews'],
    queryFn: () => interviewsAPI.studentList().then(r => r.data),
  })

  const { data: applications } = useQuery({
    queryKey: ['my-applications'],
    queryFn: () => applicationsAPI.myApplications().then(r => r.data),
  })

  const upcoming = (interviews || []).filter((i: any) =>
    !i.is_completed && i.scheduled_at && new Date(i.scheduled_at) > new Date()
  )
  const past = (interviews || []).filter((i: any) =>
    i.is_completed || (i.scheduled_at && new Date(i.scheduled_at) <= new Date())
  )

  const getAppForInterview = (interview: any) =>
    (applications || []).find((a: any) => a.id === interview.application_id)

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="page-title">My Interviews</h1>
        <p className="text-surface-500 mt-1">{upcoming.length} upcoming · {past.length} past</p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[...Array(2)].map((_, i) => <div key={i} className="card h-28 shimmer-bg rounded-2xl" />)}
        </div>
      ) : (interviews || []).length === 0 ? (
        <div className="card p-16 text-center">
          <Video size={48} className="text-surface-200 mx-auto mb-4" />
          <h3 className="font-semibold text-surface-700 mb-2">No interviews scheduled</h3>
          <p className="text-surface-400 text-sm">When a company schedules an interview with you, it will appear here with the Google Meet link.</p>
        </div>
      ) : (
        <>
          {upcoming.length > 0 && (
            <div>
              <h2 className="font-semibold text-surface-700 text-sm uppercase tracking-wide mb-4">Upcoming</h2>
              <div className="space-y-4">
                {upcoming.map((interview: any, idx: number) => {
                  const app = getAppForInterview(interview)
                  const isToday = interview.scheduled_at &&
                    format(new Date(interview.scheduled_at), 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')

                  return (
                    <motion.div
                      key={interview.id}
                      className="card p-6 border-l-4 border-l-primary-500"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.08 }}
                    >
                      {isToday && (
                        <div className="mb-4 bg-primary-50 rounded-xl px-4 py-2.5 flex items-center gap-2 text-primary-700 text-sm font-medium">
                          <span className="w-2 h-2 rounded-full bg-primary-500 animate-pulse" />
                          Your interview is today!
                        </div>
                      )}

                      <div className="flex items-start justify-between gap-4 flex-wrap">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center flex-shrink-0">
                            <Video size={22} className="text-blue-500" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-surface-900">
                              {app?.internship?.title || 'Internship Interview'}
                            </h3>
                            <p className="text-surface-500 text-sm">{app?.internship?.company?.name}</p>
                            <div className="flex flex-wrap gap-4 mt-2 text-sm">
                              {interview.scheduled_at && (
                                <>
                                  <span className="flex items-center gap-1.5 text-surface-600">
                                    <Calendar size={14} className="text-surface-400" />
                                    {format(new Date(interview.scheduled_at), 'EEEE, MMMM d, yyyy')}
                                  </span>
                                  <span className="flex items-center gap-1.5 text-surface-600">
                                    <Clock size={14} className="text-surface-400" />
                                    {format(new Date(interview.scheduled_at), 'h:mm a')}
                                    {' '}({interview.duration_minutes} min)
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {interview.google_meet_link && (
                          <a
                            href={interview.google_meet_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-primary"
                          >
                            <Video size={16} /> Join Google Meet
                            <ExternalLink size={14} />
                          </a>
                        )}
                      </div>

                      {interview.notes && (
                        <div className="mt-4 flex items-start gap-2 bg-surface-50 rounded-xl p-3 text-sm text-surface-600">
                          <Info size={15} className="text-surface-400 flex-shrink-0 mt-0.5" />
                          <p>{interview.notes}</p>
                        </div>
                      )}

                      {/* Tips */}
                      <div className="mt-4 pt-4 border-t border-surface-100">
                        <p className="text-xs font-medium text-surface-500 mb-2">Interview Tips</p>
                        <div className="flex flex-wrap gap-2">
                          {['Test your camera & mic', 'Join 5 min early', 'Prepare questions', 'Good lighting'].map(tip => (
                            <span key={tip} className="text-xs bg-surface-100 text-surface-600 px-2.5 py-1 rounded-full">{tip}</span>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </div>
          )}

          {past.length > 0 && (
            <div>
              <h2 className="font-semibold text-surface-700 text-sm uppercase tracking-wide mb-4">Past Interviews</h2>
              <div className="space-y-3">
                {past.map((interview: any) => {
                  const app = getAppForInterview(interview)
                  return (
                    <div key={interview.id} className="card p-5 opacity-70">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-surface-100 rounded-xl flex items-center justify-center">
                          <CheckCircle2 size={18} className="text-green-500" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-surface-700 text-sm">{app?.internship?.title}</p>
                          <p className="text-xs text-surface-500">
                            {interview.scheduled_at && format(new Date(interview.scheduled_at), 'PPP')} · {app?.internship?.company?.name}
                          </p>
                        </div>
                        <span className="badge-surface text-xs">Completed</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
