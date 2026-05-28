import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Save, Plus, X, Github, Linkedin, Globe, FileText, User, ArrowLeft, Upload, Camera } from 'lucide-react'
import { studentAPI, utilsAPI } from '../../services/api'
import { useAuthStore } from '../../store/authStore'

export default function StudentProfile() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [skills, setSkills] = useState<string[]>([])
  const [skillInput, setSkillInput] = useState('')
  const [uploading, setUploading] = useState(false)

  const { data: student, isLoading } = useQuery({
    queryKey: ['student-me'],
    queryFn: () => studentAPI.getMe().then(r => r.data),
  })

  const { register, handleSubmit, reset, setValue, watch, formState: { isDirty } } = useForm()
  const photoUrl = watch('profile_photo_url')

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const res = await utilsAPI.uploadFile(file)
      setValue('profile_photo_url', res.data.url, { shouldDirty: true })
      toast.success('Photo uploaded!')
    } catch (err) {
      toast.error('Failed to upload photo')
    } finally {
      setUploading(false)
    }
  }

  const { updateProfile } = useAuthStore()

  const mutation = useMutation({
    mutationFn: (data: any) => studentAPI.updateMe({ ...data, skills: JSON.stringify(skills) }),
    onSuccess: (response) => {
      qc.invalidateQueries({ queryKey: ['student-me'] })
      updateProfile({ photo: response.data.profile_photo_url, name: `${response.data.first_name} ${response.data.last_name}` })
      toast.success('Profile updated!')
    },
    onError: () => toast.error('Failed to update profile'),
  })

  useEffect(() => {
    if (student) {
      reset(student)
      try { 
        if (student.skills) {
           const s = typeof student.skills === 'string' ? JSON.parse(student.skills) : student.skills
           setSkills(Array.isArray(s) ? s : [])
        } else {
           setSkills([])
        }
      } catch { setSkills([]) }
    }
  }, [student, reset])

  const addSkill = () => {
    const s = skillInput.trim()
    if (s && !skills.includes(s)) {
      setSkills(prev => [...prev, s])
      setSkillInput('')
    }
  }

  const profileCompletion = () => {
    const fields = [student?.bio, student?.college, student?.resume_url, student?.github_url, student?.skills]
    return Math.round((fields.filter(Boolean).length / fields.length) * 100)
  }

  if (isLoading) return <div className="card h-64 shimmer-bg rounded-2xl" />

  const completion = profileCompletion()

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center gap-3 mb-2">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-surface-100 rounded-xl transition-colors">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="text-surface-500 mt-1">A complete profile increases your chances of being shortlisted</p>
        </div>
      </div>

      {/* Profile Completion */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-4">
            <div className="relative group">
              <div className="w-20 h-20 bg-gradient-to-br from-accent-100 to-primary-100 rounded-2xl flex items-center justify-center text-2xl font-bold text-accent-600 overflow-hidden border-2 border-white shadow-sm">
                {photoUrl ? (
                  <img src={photoUrl} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <>{student?.first_name?.[0]}{student?.last_name?.[0]}</>
                )}
              </div>
              <label className="absolute inset-0 flex items-center justify-center bg-black/40 text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-2xl">
                <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                <Camera size={20} />
              </label>
              {uploading && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/60 rounded-2xl">
                  <div className="w-5 h-5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                </div>
              )}
            </div>
            <div>
              <h2 className="font-bold text-xl text-surface-900">{student?.first_name} {student?.last_name}</h2>
              <p className="text-surface-500">{student?.college || 'Add your college'}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-primary-600">{completion}%</p>
            <p className="text-xs text-surface-500">Profile complete</p>
          </div>
        </div>
        <div className="w-full bg-surface-100 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-primary-500 to-accent-500 h-2 rounded-full transition-all duration-500"
            style={{ width: `${completion}%` }}
          />
        </div>
      </div>

      <form onSubmit={handleSubmit(data => mutation.mutate(data))} className="space-y-6">
        {/* Personal Info */}
        <div className="card p-6 space-y-5">
          <h2 className="font-semibold text-surface-900 text-lg border-b border-surface-100 pb-3 flex items-center gap-2">
            <User size={18} className="text-primary-500" /> Personal Information
          </h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">First Name</label>
              <input {...register('first_name')} className="input" />
            </div>
            <div>
              <label className="label">Last Name</label>
              <input {...register('last_name')} className="input" />
            </div>
          </div>

          <div>
            <label className="label">Phone</label>
            <input {...register('phone')} className="input" placeholder="+91 98765 43210" />
          </div>

          <div>
            <label className="label">Bio / About Me</label>
            <textarea {...register('bio')} rows={4} className="input resize-none"
              placeholder="Briefly describe yourself, your interests, and career goals..." />
          </div>
        </div>

        {/* Education */}
        <div className="card p-6 space-y-5">
          <h2 className="font-semibold text-surface-900 text-lg border-b border-surface-100 pb-3">Education</h2>

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">College / University</label>
              <input {...register('college')} className="input" placeholder="IIT Bombay" />
            </div>
            <div>
              <label className="label">Degree</label>
              <input {...register('degree')} className="input" placeholder="B.Tech" />
            </div>
            <div>
              <label className="label">Major</label>
              <input {...register('major')} className="input" placeholder="Computer Science" />
            </div>
            <div>
              <label className="label">Graduation Year</label>
              <input {...register('graduation_year')} type="number" className="input" placeholder="2026" />
            </div>
            <div>
              <label className="label">GPA / CGPA</label>
              <input {...register('gpa')} type="number" step="0.01" min="0" max="10" className="input" placeholder="8.5" />
            </div>
          </div>
        </div>

        {/* Skills */}
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-surface-900 text-lg border-b border-surface-100 pb-3">Skills</h2>
          <div className="flex gap-2">
            <input
              value={skillInput}
              onChange={e => setSkillInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill() }}}
              className="input flex-1"
              placeholder="Add a skill (e.g. Python, Figma, React)"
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

        {/* Links */}
        <div className="card p-6 space-y-5">
          <h2 className="font-semibold text-surface-900 text-lg border-b border-surface-100 pb-3">Links & Portfolio</h2>

          <div>
            <label className="label flex items-center gap-1.5"><FileText size={14} />Resume URL</label>
            <input {...register('resume_url')} className="input" placeholder="https://drive.google.com/..." />
          </div>
          <div>
            <label className="label flex items-center gap-1.5"><Github size={14} />GitHub</label>
            <input {...register('github_url')} className="input" placeholder="https://github.com/username" />
          </div>
          <div>
            <label className="label flex items-center gap-1.5"><Linkedin size={14} />LinkedIn</label>
            <input {...register('linkedin_url')} className="input" placeholder="https://linkedin.com/in/username" />
          </div>
          <div>
            <label className="label flex items-center gap-1.5"><Globe size={14} />Portfolio</label>
            <input {...register('portfolio_url')} className="input" placeholder="https://myportfolio.com" />
          </div>
          <div className="hidden">
            <label className="label">Profile Photo URL</label>
            <input {...register('profile_photo_url')} className="input" placeholder="https://..." />
          </div>
        </div>

        <div className="flex justify-end pb-4">
          <button type="submit" disabled={mutation.isPending} className="btn-primary px-8">
            {mutation.isPending ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Saving...
              </span>
            ) : <><Save size={16} /> Save Profile</>}
          </button>
        </div>
      </form>
    </div>
  )
}
