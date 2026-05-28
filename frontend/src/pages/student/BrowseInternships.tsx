import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { ArrowLeft, Search, MapPin, Clock, DollarSign, Filter, Wifi, Building2, X, ChevronRight } from 'lucide-react'
import { internshipsAPI } from '../../services/api'
import { useAuthStore } from '../../store/authStore'
import { format } from 'date-fns'

const DOMAINS = ['Technology', 'Design', 'Marketing', 'Finance', 'Operations', 'HR', 'Sales', 'Content', 'Research', 'Data Science', 'Product', 'Legal']

export default function BrowseInternships() {
  const { isAuthenticated, user } = useAuthStore()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [domain, setDomain] = useState('')
  const [isRemote, setIsRemote] = useState<boolean | undefined>(undefined)
  const [minStipend, setMinStipend] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  const params: any = { status: 'active' }
  if (search) params.search = search
  if (domain) params.domain = domain
  if (isRemote !== undefined) params.is_remote = isRemote
  if (minStipend) params.min_stipend = parseInt(minStipend)

  const { data: internships, isLoading } = useQuery({
    queryKey: ['internships', params],
    queryFn: () => internshipsAPI.list(params).then(r => r.data),
    staleTime: 10_000,
  })

  const clearFilters = () => {
    setSearch(''); setDomain(''); setIsRemote(undefined); setMinStipend('')
  }

  const hasFilters = search || domain || isRemote !== undefined || minStipend

  return (
    <div className="min-h-screen bg-surface-50">
      {/* Header bar */}
      <div className="bg-white border-b border-surface-200 sticky top-0 z-30">
        <div className="page-container py-4">
          <div className="flex items-center gap-3">
            {isAuthenticated && (
              <button onClick={() => navigate(-1)} className="p-2 hover:bg-surface-100 rounded-xl transition-colors mr-1">
                <ArrowLeft size={20} />
              </button>
            )}
            {!isAuthenticated && (
              <Link to="/" className="font-bold text-surface-900 mr-2 flex items-center gap-2">
                <div className="w-7 h-7 bg-gradient-to-br from-primary-500 to-accent-500 rounded-lg flex items-center justify-center">
                  <Building2 size={13} className="text-white" />
                </div>
                InternLink
              </Link>
            )}
            <div className="relative flex-1 max-w-xl">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-surface-400" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search roles, companies, skills..."
                className="input pl-10 bg-surface-50"
              />
            </div>
            <button
              onClick={() => setShowFilters(f => !f)}
              className={`btn-secondary gap-2 ${showFilters ? 'border-primary-300 text-primary-700' : ''}`}
            >
              <Filter size={16} /> Filters
              {hasFilters && <span className="w-2 h-2 rounded-full bg-primary-500" />}
            </button>
            {!isAuthenticated && (
              <Link to="/login" className="btn-primary text-sm hidden sm:flex">Sign In</Link>
            )}
          </div>

          {/* Expanded Filters */}
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-surface-100"
            >
              <select value={domain} onChange={e => setDomain(e.target.value)} className="input w-auto">
                <option value="">All Domains</option>
                {DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>

              <select
                value={isRemote === undefined ? '' : String(isRemote)}
                onChange={e => setIsRemote(e.target.value === '' ? undefined : e.target.value === 'true')}
                className="input w-auto"
              >
                <option value="">All Modes</option>
                <option value="true">Remote</option>
                <option value="false">On-Site</option>
              </select>

              <input
                value={minStipend}
                onChange={e => setMinStipend(e.target.value)}
                type="number"
                placeholder="Min stipend (₹)"
                className="input w-40"
              />

              {hasFilters && (
                <button onClick={clearFilters} className="btn-ghost text-danger-500 text-sm">
                  <X size={14} /> Clear all
                </button>
              )}
            </motion.div>
          )}
        </div>
      </div>

      <div className="page-container py-8">
        {/* Result count */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-surface-500 text-sm">
            {isLoading ? 'Loading...' : `${internships?.length || 0} internships found`}
          </p>
          {domain && (
            <span className="badge-primary flex items-center gap-1.5">
              {domain}
              <button onClick={() => setDomain('')}><X size={12} /></button>
            </span>
          )}
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(9)].map((_, i) => (
              <div key={i} className="card h-52 shimmer-bg rounded-2xl" />
            ))}
          </div>
        ) : !internships || internships.length === 0 ? (
          <div className="card p-16 text-center">
            <Search size={48} className="text-surface-200 mx-auto mb-4" />
            <h3 className="text-surface-700 font-semibold mb-2">No internships found</h3>
            <p className="text-surface-400 text-sm">Try different filters or search terms</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {internships.map((internship: any, idx: number) => (
              <motion.div
                key={internship.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04, duration: 0.3 }}
              >
                <Link to={`/internships/${internship.id}`}>
                  <div className="card-hover p-6 h-full flex flex-col">
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-primary-100 to-accent-100 rounded-2xl flex items-center justify-center font-bold text-lg text-primary-600">
                        {internship.company?.name?.[0] || 'C'}
                      </div>
                      <div className="flex gap-1.5">
                        {internship.is_remote && (
                          <span className="badge-success flex items-center gap-1">
                            <Wifi size={11} /> Remote
                          </span>
                        )}
                        {internship.is_hybrid && <span className="badge-surface">Hybrid</span>}
                      </div>
                    </div>

                    <h3 className="font-semibold text-surface-900 mb-1 line-clamp-2">{internship.title}</h3>
                    <p className="text-sm text-surface-500 mb-1">{internship.company?.name}</p>

                    {internship.domain && (
                      <span className="badge-accent text-xs self-start mb-3">{internship.domain}</span>
                    )}

                    <p className="text-sm text-surface-500 line-clamp-2 flex-1 mb-4">
                      {internship.description}
                    </p>

                    <div className="flex flex-wrap gap-2 pt-3 border-t border-surface-100">
                      {internship.location && (
                        <span className="flex items-center gap-1 text-xs text-surface-500">
                          <MapPin size={11} /> {internship.location}
                        </span>
                      )}
                      {internship.duration_months && (
                        <span className="flex items-center gap-1 text-xs text-surface-500">
                          <Clock size={11} /> {internship.duration_months}mo
                        </span>
                      )}
                      {internship.stipend_min && (
                        <span className="text-xs text-green-600 font-medium">
                          ₹{internship.stipend_min.toLocaleString()}{internship.stipend_max ? `–${internship.stipend_max.toLocaleString()}` : '+'}/mo
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
