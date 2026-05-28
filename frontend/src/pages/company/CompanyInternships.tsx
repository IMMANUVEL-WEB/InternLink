import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import { PlusCircle, Briefcase, MapPin, Clock, Users, Edit2, Trash2, Eye, ToggleLeft, ToggleRight } from 'lucide-react'
import { internshipsAPI } from '../../services/api'

export default function CompanyInternships() {
  const qc = useQueryClient()
  const { data: internships, isLoading } = useQuery({
    queryKey: ['my-internships'],
    queryFn: () => internshipsAPI.my().then(r => r.data),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => internshipsAPI.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['my-internships'] }); toast.success('Internship deleted') },
    onError: () => toast.error('Failed to delete'),
  })

  const toggleMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      internshipsAPI.update(id, { status }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['my-internships'] }); toast.success('Status updated') },
  })

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="card h-28 shimmer-bg rounded-2xl" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Internships</h1>
          <p className="text-surface-500 mt-1">{internships?.length || 0} listings total</p>
        </div>
        <Link to="/company/internships/new" className="btn-primary">
          <PlusCircle size={18} /> Post New
        </Link>
      </div>

      {!internships || internships.length === 0 ? (
        <div className="card p-16 text-center">
          <Briefcase size={48} className="text-surface-200 mx-auto mb-4" />
          <h3 className="text-surface-700 font-semibold mb-2">No internships yet</h3>
          <p className="text-surface-400 text-sm mb-6">Post your first internship to start receiving applications.</p>
          <Link to="/company/internships/new" className="btn-primary">Post Internship</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {internships.map((i: any, idx: number) => (
            <motion.div
              key={i.id}
              className="card p-6 hover:shadow-card-hover transition-all"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold text-surface-900 text-lg">{i.title}</h3>
                    <span className={`badge ${i.status === 'active' ? 'badge-success' : 'badge-surface'}`}>
                      {i.status}
                    </span>
                    {i.is_remote && <span className="badge-primary">Remote</span>}
                  </div>

                  <div className="flex flex-wrap gap-4 text-sm text-surface-500 mb-3">
                    {i.location && (
                      <span className="flex items-center gap-1.5"><MapPin size={14} />{i.location}</span>
                    )}
                    {i.duration_months && (
                      <span className="flex items-center gap-1.5"><Clock size={14} />{i.duration_months} months</span>
                    )}
                    {i.openings && (
                      <span className="flex items-center gap-1.5"><Users size={14} />{i.openings} opening{i.openings > 1 ? 's' : ''}</span>
                    )}
                    {i.stipend_min && (
                      <span className="text-green-600 font-medium">
                        ₹{i.stipend_min.toLocaleString()}{i.stipend_max ? `–${i.stipend_max.toLocaleString()}` : '+'}/mo
                      </span>
                    )}
                    {i.deadline && (
                      <span className="text-orange-500">Deadline: {format(new Date(i.deadline), 'MMM d, yyyy')}</span>
                    )}
                  </div>

                  {i.skills_required && (
                    <div className="flex flex-wrap gap-1.5">
                      {JSON.parse(i.skills_required || '[]').slice(0, 5).map((skill: string) => (
                        <span key={skill} className="badge-surface">{skill}</span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => toggleMutation.mutate({
                      id: i.id,
                      status: i.status === 'active' ? 'closed' : 'active'
                    })}
                    className="p-2 rounded-lg hover:bg-surface-100 text-surface-500 hover:text-surface-700 transition-all"
                    title={i.status === 'active' ? 'Close listing' : 'Reopen listing'}
                  >
                    {i.status === 'active' ? <ToggleRight size={20} className="text-green-500" /> : <ToggleLeft size={20} />}
                  </button>
                  <Link
                    to={`/internships/${i.id}`}
                    className="p-2 rounded-lg hover:bg-surface-100 text-surface-500 hover:text-primary-600 transition-all"
                  >
                    <Eye size={18} />
                  </Link>
                  <button
                    onClick={() => {
                      if (confirm('Delete this internship?')) deleteMutation.mutate(i.id)
                    }}
                    className="p-2 rounded-lg hover:bg-danger-100 text-surface-500 hover:text-danger-500 transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
