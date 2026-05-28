import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { format } from 'date-fns'
import { FileText, Calendar, CheckCircle2, Clock, Search, ArrowRight, Video, Star } from 'lucide-react'
import { studentAPI, applicationsAPI, interviewsAPI, internshipsAPI } from '../../services/api'
import { useAuthStore } from '../../store/authStore'

const STATUS_COLOR: Record<string, string> = {
  pending: 'status-pending',
  reviewing: 'status-reviewing',
  shortlisted: 'status-shortlisted',
  interview_scheduled: 'status-interview_scheduled',
  selected: 'status-selected',
  rejected: 'status-rejected',
}

export default function StudentDashboard() {
  const { user } = useAuthStore()
  const { data: stats } = useQuery({
    queryKey: ['student-stats'],
    queryFn: () => studentAPI.stats().then(r => r.data),
  })
  const { data: applications } = useQuery({
    queryKey: ['my-applications'],
    queryFn: () => applicationsAPI.myApplications().then(r => r.data),
  })
  const { data: interviews } = useQuery({
    queryKey: ['my-interviews'],
    queryFn: () => interviewsAPI.studentList().then(r => r.data),
  })
  const { data: featuredInternships } = useQuery({
    queryKey: ['featured-internships'],
    queryFn: () => internshipsAPI.list({ limit: 4 }).then(r => r.data),
  })

  const upcomingInterviews = (interviews || []).filter((i: any) =>
    i.scheduled_at && new Date(i.scheduled_at) > new Date() && !i.is_completed
  )

  const statCards = [
    { label: 'Total Applied', value: stats?.total_applications || 0, icon: FileText, color: 'text-primary-600', bg: 'bg-primary-50' },
    { label: 'Shortlisted', value: stats?.shortlisted || 0, icon: Star, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Interviews', value: stats?.interviews_scheduled || 0, icon: Calendar, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Selected', value: stats?.selected || 0, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
  ]

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="page-title">
            Welcome back, {user?.profile?.name?.split(' ')[0] || 'Student'} 👋
          </h1>
          <p className="text-surface-500 mt-1">Track your internship applications and interviews</p>
        </div>
        <Link to="/internships" className="btn-primary">
          <Search size={18} /> Browse Internships
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, color, bg }, i) => (
          <motion.div
            key={label}
            className="stat-card"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <div className={`w-10 h-10 ${bg} ${color} rounded-xl flex items-center justify-center mb-3`}>
              <Icon size={18} />
            </div>
            <span className="stat-value">{value}</span>
            <span className="stat-label">{label}</span>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upcoming Interviews */}
        <div className="card">
          <div className="p-5 border-b border-surface-100 flex items-center justify-between">
            <h3 className="font-semibold text-surface-900 flex items-center gap-2">
              <Calendar size={16} className="text-primary-500" />
              Upcoming Interviews
            </h3>
            <Link to="/student/interviews" className="text-xs text-primary-600 font-medium flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-surface-50">
            {upcomingInterviews.length === 0 ? (
              <div className="p-8 text-center text-surface-400 text-sm">
                No upcoming interviews yet
              </div>
            ) : upcomingInterviews.slice(0, 3).map((interview: any) => (
              <div key={interview.id} className="px-5 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center">
                    <Video size={16} className="text-blue-500" />
                  </div>
                  <div>
                    <p className="font-medium text-surface-900 text-sm">Interview Scheduled</p>
                    <p className="text-xs text-surface-500">
                      {interview.scheduled_at && format(new Date(interview.scheduled_at), 'PPp')}
                    </p>
                  </div>
                </div>
                {interview.google_meet_link && (
                  <a href={interview.google_meet_link} target="_blank" className="btn-primary text-xs py-1.5 px-3">
                    Join
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Recent Applications */}
        <div className="card">
          <div className="p-5 border-b border-surface-100 flex items-center justify-between">
            <h3 className="font-semibold text-surface-900 flex items-center gap-2">
              <FileText size={16} className="text-accent-500" />
              My Applications
            </h3>
            <Link to="/student/applications" className="text-xs text-primary-600 font-medium flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-surface-50">
            {!applications || applications.length === 0 ? (
              <div className="p-8 text-center">
                <FileText size={32} className="text-surface-200 mx-auto mb-3" />
                <p className="text-surface-500 text-sm mb-3">No applications yet</p>
                <Link to="/internships" className="btn-primary text-xs py-2 px-4">Start Applying</Link>
              </div>
            ) : applications.slice(0, 5).map((app: any) => (
              <div key={app.id} className="px-5 py-4 flex items-center justify-between hover:bg-surface-50">
                <div className="min-w-0">
                  <p className="font-medium text-surface-900 text-sm truncate">{app.internship?.title}</p>
                  <p className="text-xs text-surface-500">{app.internship?.company?.name}</p>
                </div>
                <span className={STATUS_COLOR[app.status] || 'badge-surface'}>
                  {app.status.replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Featured Internships */}
      {featuredInternships && featuredInternships.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-5">
            <h3 className="section-title">Recommended for You</h3>
            <Link to="/internships" className="text-sm text-primary-600 font-medium flex items-center gap-1 hover:gap-2 transition-all">
              Browse all <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featuredInternships.map((i: any) => (
              <Link key={i.id} to={`/internships/${i.id}`}>
                <div className="card-hover p-5 h-full">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary-100 to-accent-100 rounded-xl flex items-center justify-center font-bold text-primary-600 mb-3">
                    {i.company?.name?.[0] || 'C'}
                  </div>
                  <h4 className="font-semibold text-surface-900 text-sm mb-1 line-clamp-2">{i.title}</h4>
                  <p className="text-xs text-surface-500 mb-3">{i.company?.name}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {i.is_remote && <span className="badge-success">Remote</span>}
                    {i.stipend_min && (
                      <span className="badge-primary">₹{i.stipend_min.toLocaleString()}/mo</span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
