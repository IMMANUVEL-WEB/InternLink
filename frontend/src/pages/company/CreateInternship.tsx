import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { ArrowLeft, Plus, X } from 'lucide-react'
import { internshipsAPI } from '../../services/api'

const schema = z.object({
  title: z.string().min(3, 'Title required'),
  description: z.string().min(20, 'Description must be at least 20 chars'),
  requirements: z.string().optional(),
  responsibilities: z.string().optional(),
  location: z.string().optional(),
  is_remote: z.boolean().default(false),
  is_hybrid: z.boolean().default(false),
  stipend_min: z.coerce.number().optional(),
  stipend_max: z.coerce.number().optional(),
  duration_months: z.coerce.number().optional(),
  openings: z.coerce.number().min(1).default(1),
  domain: z.string().optional(),
  deadline: z.string().optional(),
  start_date: z.string().optional(),
})

type FormData = z.infer<typeof schema>

const DOMAINS = ['Technology', 'Design', 'Marketing', 'Finance', 'Operations', 'HR', 'Sales', 'Content', 'Research', 'Data Science', 'Product', 'Legal']

export default function CreateInternship() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [skills, setSkills] = useState<string[]>([])
  const [skillInput, setSkillInput] = useState('')

  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { openings: 1, is_remote: false, is_hybrid: false },
  })

  const mutation = useMutation({
    mutationFn: (data: any) => internshipsAPI.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my-internships'] })
      toast.success('Internship posted successfully!')
      navigate('/company/internships')
    },
    onError: (err: any) => toast.error(err.response?.data?.detail || 'Failed to post internship'),
  })

  const onSubmit = (data: FormData) => {
    mutation.mutate({
      ...data,
      skills_required: JSON.stringify(skills),
      deadline: data.deadline ? new Date(data.deadline).toISOString() : null,
      start_date: data.start_date ? new Date(data.start_date).toISOString() : null,
    })
  }

  const addSkill = () => {
    const s = skillInput.trim()
    if (s && !skills.includes(s)) {
      setSkills(prev => [...prev, s])
      setSkillInput('')
    }
  }

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <div className="flex items-center gap-3 mb-8">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-surface-100 rounded-xl transition-colors">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="page-title">Post New Internship</h1>
          <p className="text-surface-500 text-sm mt-0.5">Fill in the details to attract the right candidates</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Info */}
        <div className="card p-6 space-y-5">
          <h2 className="font-semibold text-surface-900 text-lg border-b border-surface-100 pb-3">Basic Information</h2>

          <div>
            <label className="label">Job Title *</label>
            <input {...register('title')} className="input" placeholder="e.g. Frontend Developer Intern" />
            {errors.title && <p className="text-danger-500 text-xs mt-1">{errors.title.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Domain</label>
              <select {...register('domain')} className="input">
                <option value="">Select domain</option>
                {DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Number of Openings</label>
              <input {...register('openings')} type="number" min={1} className="input" placeholder="1" />
            </div>
          </div>

          <div>
            <label className="label">Description *</label>
            <textarea {...register('description')} rows={5} className="input resize-none"
              placeholder="Describe the internship role, what the intern will work on, team culture..." />
            {errors.description && <p className="text-danger-500 text-xs mt-1">{errors.description.message}</p>}
          </div>

          <div>
            <label className="label">Responsibilities</label>
            <textarea {...register('responsibilities')} rows={4} className="input resize-none"
              placeholder="List key responsibilities (one per line or as paragraph)..." />
          </div>

          <div>
            <label className="label">Requirements</label>
            <textarea {...register('requirements')} rows={3} className="input resize-none"
              placeholder="Required skills, qualifications, year of study..." />
          </div>
        </div>

        {/* Skills */}
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-surface-900 text-lg border-b border-surface-100 pb-3">Skills Required</h2>
          <div className="flex gap-2">
            <input
              value={skillInput}
              onChange={e => setSkillInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill() }}}
              className="input flex-1"
              placeholder="Type a skill and press Enter (e.g. React, Python)"
            />
            <button type="button" onClick={addSkill} className="btn-secondary px-4">
              <Plus size={16} />
            </button>
          </div>
          {skills.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {skills.map(skill => (
                <span key={skill} className="badge-primary flex items-center gap-1.5">
                  {skill}
                  <button type="button" onClick={() => setSkills(s => s.filter(x => x !== skill))}>
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Location & Mode */}
        <div className="card p-6 space-y-5">
          <h2 className="font-semibold text-surface-900 text-lg border-b border-surface-100 pb-3">Location & Mode</h2>

          <div>
            <label className="label">Location</label>
            <input {...register('location')} className="input" placeholder="e.g. Bangalore, India" />
          </div>

          <div className="flex gap-6">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input {...register('is_remote')} type="checkbox" className="w-4 h-4 rounded text-primary-600" />
              <span className="text-sm font-medium text-surface-700">Remote Work</span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input {...register('is_hybrid')} type="checkbox" className="w-4 h-4 rounded text-primary-600" />
              <span className="text-sm font-medium text-surface-700">Hybrid</span>
            </label>
          </div>
        </div>

        {/* Compensation & Timeline */}
        <div className="card p-6 space-y-5">
          <h2 className="font-semibold text-surface-900 text-lg border-b border-surface-100 pb-3">Compensation & Timeline</h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Min Stipend (₹/month)</label>
              <input {...register('stipend_min')} type="number" className="input" placeholder="5000" />
            </div>
            <div>
              <label className="label">Max Stipend (₹/month)</label>
              <input {...register('stipend_max')} type="number" className="input" placeholder="15000" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label">Duration (months)</label>
              <input {...register('duration_months')} type="number" className="input" placeholder="3" />
            </div>
            <div>
              <label className="label">Application Deadline</label>
              <input {...register('deadline')} type="date" className="input" />
            </div>
            <div>
              <label className="label">Start Date</label>
              <input {...register('start_date')} type="date" className="input" />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pb-4">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={mutation.isPending} className="btn-primary px-8">
            {mutation.isPending ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Posting...
              </span>
            ) : 'Post Internship'}
          </button>
        </div>
      </form>
    </div>
  )
}
