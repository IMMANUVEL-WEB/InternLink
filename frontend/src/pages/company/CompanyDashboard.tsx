import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Briefcase, Users, Clock, CheckCircle2, PlusCircle, ArrowRight, TrendingUp, Calendar } from 'lucide-react'
import { companyAPI, applicationsAPI, internshipsAPI } from '../../services/api'
import { format } from 'date-fns'

const COLORS = ['#6366f1', '#d946ef', '#22c55e', '#f59e0b', '#ef4444', '#3b82f6', '#71717a']

export default function CompanyDashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['company-stats'],
    queryFn: () => companyAPI.stats().then(r => r.data),
  })

  const { data: applications } = useQuery({
    queryKey: ['company-applications'],
    queryFn: () => applicationsAPI.allCompany().then(r => r.data),
  })

  const { data: internships } = useQuery({
    queryKey: ['my-internships'],
    queryFn: () => internshipsAPI.my().then(r => r.data),
  })

  const statCards = [
    { label: 'Active Internships', value: stats?.active_internships || 0, icon: Briefcase, color: 'text-primary-600', bg: 'bg-primary-50' },
    { label: 'Total Applications', value: stats?.total_applications || 0, icon: Users, color: 'text-accent-600', bg: 'bg-accent-50' },
    { label: 'Pending Review', value: stats?.pending_applications || 0, icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { label: 'Selected Candidates', value: stats?.selected || 0, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
  ]

  const pieData = stats ? [
    { name: 'Pending', value: stats.pending_applications || 0 },
    { name: 'Shortlisted', value: stats.shortlisted || 0 },
    { name: 'Selected', value: stats.selected || 0 },
  ].filter(d => d.value > 0) : []

  const recentApps = applications?.slice(0, 5) || []

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      pending: 'status-pending', reviewing: 'status-reviewing', shortlisted: 'status-shortlisted',
      interview_scheduled: 'status-interview_scheduled', selected: 'status-selected',
      rejected: 'status-rejected'
    }
    return <span className={map[status] || 'badge-surface'}>{status.replace('_', ' ')}</span>
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card p-6 h-24 shimmer-bg rounded-2xl" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="text-surface-500 mt-1">Track your internship pipeline</p>
        </div>
        <Link to="/company/internships/new" className="btn-primary">
          <PlusCircle size={18} /> Post Internship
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
            transition={{ delay: i * 0.08, duration: 0.4 }}
          >
            <div className={`w-10 h-10 ${bg} ${color} rounded-xl flex items-center justify-center mb-3`}>
              <Icon size={18} />
            </div>
            <span className="stat-value">{value}</span>
            <span className="stat-label">{label}</span>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Applications by Status */}
        <div className="card p-6 col-span-2">
          <h3 className="font-semibold text-surface-900 mb-4 flex items-center gap-2">
            <TrendingUp size={16} className="text-primary-500" />
            Applications Overview
          </h3>
          {stats && (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={[
                { name: 'Pending', value: stats.pending_applications || 0 },
                { name: 'Shortlisted', value: stats.shortlisted || 0 },
                { name: 'Selected', value: stats.selected || 0 },
              ]}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Pie Chart */}
        <div className="card p-6">
          <h3 className="font-semibold text-surface-900 mb-4">Status Breakdown</h3>
          {pieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} dataKey="value">
                    {pieData.map((_, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {pieData.map((item, i) => (
                  <div key={item.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i] }} />
                      <span className="text-surface-600">{item.name}</span>
                    </div>
                    <span className="font-medium text-surface-900">{item.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-8 text-surface-400 text-sm">No applications yet</div>
          )}
        </div>
      </div>

      {/* Recent Applications + Active Listings */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Applications */}
        <div className="card">
          <div className="p-5 border-b border-surface-100 flex items-center justify-between">
            <h3 className="font-semibold text-surface-900">Recent Applications</h3>
            <Link to="/company/applications" className="text-xs text-primary-600 font-medium flex items-center gap-1 hover:gap-2 transition-all">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-surface-50">
            {recentApps.length === 0 ? (
              <div className="p-8 text-center text-surface-400 text-sm">No applications yet</div>
            ) : recentApps.map((app: any) => (
              <div key={app.id} className="px-5 py-4 flex items-center justify-between hover:bg-surface-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-primary-100 to-accent-100 rounded-xl flex items-center justify-center text-xs font-bold text-primary-600">
                    {app.student?.first_name?.[0] || 'S'}
                  </div>
                  <div>
                    <p className="font-medium text-surface-900 text-sm">
                      {app.student?.first_name} {app.student?.last_name}
                    </p>
                    <p className="text-xs text-surface-500">{app.internship?.title}</p>
                  </div>
                </div>
                {statusBadge(app.status)}
              </div>
            ))}
          </div>
        </div>

        {/* Active Internships */}
        <div className="card">
          <div className="p-5 border-b border-surface-100 flex items-center justify-between">
            <h3 className="font-semibold text-surface-900">Your Internships</h3>
            <Link to="/company/internships" className="text-xs text-primary-600 font-medium flex items-center gap-1 hover:gap-2 transition-all">
              Manage <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-surface-50">
            {!internships || internships.length === 0 ? (
              <div className="p-8 text-center">
                <Briefcase size={32} className="text-surface-300 mx-auto mb-3" />
                <p className="text-surface-500 text-sm mb-3">No internships posted yet</p>
                <Link to="/company/internships/new" className="btn-primary text-xs py-2 px-4">
                  Post First Internship
                </Link>
              </div>
            ) : internships.slice(0, 5).map((internship: any) => (
              <div key={internship.id} className="px-5 py-4 flex items-center justify-between hover:bg-surface-50">
                <div>
                  <p className="font-medium text-surface-900 text-sm">{internship.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-surface-500">{internship.openings} opening{internship.openings > 1 ? 's' : ''}</span>
                    {internship.deadline && (
                      <span className="text-xs text-surface-400 flex items-center gap-1">
                        <Calendar size={11} /> Due {format(new Date(internship.deadline), 'MMM d')}
                      </span>
                    )}
                  </div>
                </div>
                <span className={`badge ${internship.status === 'active' ? 'badge-success' : 'badge-surface'}`}>
                  {internship.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
