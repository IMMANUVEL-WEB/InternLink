import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Building2, Globe, MapPin, Users, Calendar, Save, ArrowLeft, Camera } from 'lucide-react'
import { companyAPI, utilsAPI } from '../../services/api'
import { useAuthStore } from '../../store/authStore'

const SIZES = ['startup', 'small', 'medium', 'large', 'enterprise']
const INDUSTRIES = ['Technology', 'Finance', 'Healthcare', 'Education', 'E-Commerce', 'Manufacturing', 'Consulting', 'Media', 'Logistics', 'Other']

export default function CompanyProfile() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { updateProfile } = useAuthStore()
  const [uploading, setUploading] = useState(false)

  const { data: company, isLoading, refetch } = useQuery({
    queryKey: ['company-me'],
    queryFn: () => companyAPI.getMe().then(r => r.data),
  })

  const { register, handleSubmit, reset, setValue, watch, formState: { isDirty } } = useForm()
  const logoUrl = watch('logo_url')

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const res = await utilsAPI.uploadFile(file)
      setValue('logo_url', res.data.url, { shouldDirty: true })
      toast.success('Logo uploaded!')
    } catch (err) {
      toast.error('Failed to upload logo')
    } finally {
      setUploading(false)
    }
  }

  useEffect(() => {
    if (company) reset(company)
  }, [company, reset])

  const mutation = useMutation({
    mutationFn: (data: any) => companyAPI.updateMe(data),
    onSuccess: (response) => {
      qc.invalidateQueries({ queryKey: ['company-me'] })
      updateProfile({ logo: response.data.logo_url, name: response.data.name })
      toast.success('Profile updated!')
      refetch()
    },
    onError: () => toast.error('Failed to update profile'),
  })

  if (isLoading) {
    return <div className="card p-8 h-64 shimmer-bg rounded-2xl" />
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-surface-100 rounded-xl transition-colors">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="page-title">Company Profile</h1>
          <p className="text-surface-500 mt-1">Manage your company information</p>
        </div>
      </div>

      {/* Profile Header Card */}
      <div className="card p-6">
        <div className="flex items-center gap-6">
          <div className="relative group">
            <div className="w-24 h-24 bg-gradient-to-br from-primary-100 to-accent-100 rounded-2xl flex items-center justify-center text-3xl font-bold text-primary-600 overflow-hidden border-2 border-white shadow-sm">
              {logoUrl ? (
                <img src={logoUrl} alt="Company Logo" className="w-full h-full object-cover" />
              ) : (
                <>{company?.name?.[0] || 'C'}</>
              )}
            </div>
            <label className="absolute inset-0 flex items-center justify-center bg-black/40 text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-2xl">
              <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
              <Camera size={24} />
            </label>
            {uploading && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/60 rounded-2xl">
                <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-surface-900">{company?.name}</h2>
            <p className="text-surface-500">{company?.industry} · {company?.location}</p>
            {company?.is_verified && (
              <span className="badge-success mt-2 inline-flex">✓ Verified Company</span>
            )}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(data => mutation.mutate(data))} className="space-y-6">
        {/* Basic Info */}
        <div className="card p-6 space-y-5">
          <h2 className="font-semibold text-surface-900 text-lg border-b border-surface-100 pb-3">Basic Information</h2>

          <div>
            <label className="label">Company Name</label>
            <input {...register('name')} className="input" placeholder="Acme Corp" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Industry</label>
              <select {...register('industry')} className="input">
                <option value="">Select industry</option>
                {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Company Size</label>
              <select {...register('size')} className="input">
                <option value="">Select size</option>
                {SIZES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Location</label>
              <input {...register('location')} className="input" placeholder="Bangalore, India" />
            </div>
            <div>
              <label className="label">Founded Year</label>
              <input {...register('founded_year')} type="number" className="input" placeholder="2020" />
            </div>
          </div>

          <div>
            <label className="label">Description</label>
            <textarea {...register('description')} rows={4} className="input resize-none"
              placeholder="Tell students about your company, culture, and what makes you unique..." />
          </div>
        </div>

        {/* Links */}
        <div className="card p-6 space-y-5">
          <h2 className="font-semibold text-surface-900 text-lg border-b border-surface-100 pb-3">Online Presence</h2>

          <div>
            <label className="label flex items-center gap-1.5"><Globe size={14} />Website</label>
            <input {...register('website')} className="input" placeholder="https://company.com" />
          </div>
          <div>
            <label className="label flex items-center gap-1.5"><Building2 size={14} />LinkedIn</label>
            <input {...register('linkedin_url')} className="input" placeholder="https://linkedin.com/company/..." />
          </div>
          <div className="hidden">
            <label className="label">Logo URL</label>
            <input {...register('logo_url')} className="input" placeholder="https://..." />
          </div>
        </div>

        <div className="flex justify-end pb-4">
          <button
            type="submit"
            disabled={mutation.isPending || !isDirty}
            className="btn-primary px-8"
          >
            {mutation.isPending ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Saving...
              </span>
            ) : <><Save size={16} /> Save Changes</>}
          </button>
        </div>
      </form>
    </div>
  )
}
