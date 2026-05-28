import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { 
  Users, Building2, Briefcase, CheckCircle2, 
  Clock, TrendingUp, BarChart3, ShieldCheck
} from 'lucide-react'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const res = await axios.get(`${API_URL}/admin/stats`)
      return res.data
    }
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const statCards = [
    { 
      label: 'Total Companies', 
      value: stats?.total_companies || 0, 
      icon: Building2, 
      color: 'bg-blue-500',
      trend: '+12% from last month'
    },
    { 
      label: 'Total Students', 
      value: stats?.total_students || 0, 
      icon: Users, 
      color: 'bg-purple-500',
      trend: '+18% from last month'
    },
    { 
      label: 'Total Internships', 
      value: stats?.total_internships || 0, 
      icon: Briefcase, 
      color: 'bg-emerald-500',
      trend: '+5% from last month'
    },
    { 
      label: 'Applications', 
      value: stats?.total_applications || 0, 
      icon: TrendingUp, 
      color: 'bg-orange-500',
      trend: '+25% from last month'
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Admin Dashboard</h1>
        <p className="text-surface-500">Overview of the InternLink platform</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card p-6 relative overflow-hidden group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl ${stat.color} text-white`}>
                <stat.icon size={24} />
              </div>
              <BarChart3 size={20} className="text-surface-100 group-hover:text-surface-200 transition-colors" />
            </div>
            <div>
              <p className="text-sm font-medium text-surface-500 mb-1">{stat.label}</p>
              <h3 className="text-3xl font-bold text-surface-900">{stat.value}</h3>
              <p className="text-xs text-emerald-600 mt-2 flex items-center gap-1 font-medium">
                <TrendingUp size={12} />
                {stat.trend}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="card p-6">
          <h3 className="text-lg font-bold text-surface-900 mb-6 flex items-center gap-2">
            <ShieldCheck size={20} className="text-primary-500" />
            Platform Summary
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-surface-50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-sm font-medium text-surface-700">Active Internships</span>
              </div>
              <span className="font-bold text-surface-900">{stats?.active_internships || 0}</span>
            </div>
            <div className="flex items-center justify-between p-4 bg-surface-50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-blue-500" />
                <span className="text-sm font-medium text-surface-700">Selected Candidates</span>
              </div>
              <span className="font-bold text-surface-900">{stats?.selected_candidates || 0}</span>
            </div>
          </div>
        </div>

        <div className="card p-6 flex flex-col justify-center items-center text-center space-y-4">
          <div className="w-16 h-16 bg-primary-50 rounded-full flex items-center justify-center text-primary-600">
            <BarChart3 size={32} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-surface-900">Reports coming soon</h3>
            <p className="text-sm text-surface-500 max-w-xs mx-auto">
              We are working on detailed analytics and reports for students and companies.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
