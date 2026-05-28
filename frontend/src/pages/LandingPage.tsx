import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { adminAPI, internshipsAPI } from '../services/api'
import {
  Briefcase, Users, Building2, Zap, ArrowRight, Star, CheckCircle2,
  Globe, TrendingUp, Award, Shield, ChevronRight, Search
} from 'lucide-react'

const fadeUp = {
  hidden:  { opacity: 0, y: 24 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5, ease: 'easeOut' } }),
}

export default function LandingPage() {
  const { data: stats } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => adminAPI.stats().then(r => r.data),
  })

  const { data: internships } = useQuery({
    queryKey: ['featured-internships'],
    queryFn: () => internshipsAPI.list({ limit: 6, status: 'active' }).then(r => r.data),
  })

  return (
    <div className="min-h-screen bg-white font-sans">
      {/* ── Navbar ─────────────────────────────────── */}
      <nav className="fixed top-0 inset-x-0 z-50 glass border-b border-white/30">
        <div className="page-container flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-accent-500 rounded-lg flex items-center justify-center">
              <Briefcase size={16} className="text-white" />
            </div>
            <span className="font-bold text-lg text-surface-900">InternLink</span>
          </Link>
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-surface-600">
            <Link to="/internships" className="hover:text-primary-600 transition-colors">Browse Internships</Link>
            <a href="#features" className="hover:text-primary-600 transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-primary-600 transition-colors">How It Works</a>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-ghost text-sm">Sign In</Link>
            <Link to="/register" className="btn-primary text-sm">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ───────────────────────────────────── */}
      <section className="relative pt-32 pb-24 overflow-hidden">
        <div className="absolute inset-0 bg-mesh-primary pointer-events-none" />
        <div className="absolute top-20 right-20 w-96 h-96 bg-primary-100 rounded-full blur-3xl opacity-40" />
        <div className="absolute bottom-0 left-10 w-72 h-72 bg-accent-100 rounded-full blur-3xl opacity-30" />

        <div className="page-container relative">
          <motion.div
            className="max-w-3xl mx-auto text-center"
            initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
          >
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-50 border border-primary-200 text-primary-700 text-sm font-medium mb-6">
              <Zap size={14} className="fill-primary-500" />
              The Future of Internship Hiring
            </motion.div>

            <motion.h1 variants={fadeUp} className="text-5xl sm:text-6xl font-bold text-surface-900 leading-tight mb-6 text-balance">
              Land Your Dream{' '}
              <span className="gradient-text">Internship</span>{' '}
              with Ease
            </motion.h1>

            <motion.p variants={fadeUp} className="text-xl text-surface-500 mb-10 leading-relaxed text-balance">
              Connect companies with talented students. Post internships, manage applications,
              schedule Google Meet interviews, and select candidates — all in one platform.
            </motion.p>

            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register?role=student" className="btn-primary py-3 px-8 text-base">
                Find Internships <ArrowRight size={18} />
              </Link>
              <Link to="/register?role=company" className="btn-secondary py-3 px-8 text-base">
                Post Internships <Building2 size={18} />
              </Link>
            </motion.div>

            {/* Floating Search Bar */}
            <motion.div variants={fadeUp} className="mt-12 max-w-2xl mx-auto">
              <Link
                to="/internships"
                className="flex items-center gap-3 card px-5 py-4 hover:shadow-card-hover transition-all cursor-pointer group"
              >
                <Search size={18} className="text-surface-400" />
                <span className="text-surface-400 text-sm flex-1 text-left">Search internships by role, company, skill...</span>
                <span className="text-xs text-primary-600 font-medium group-hover:gap-2 flex items-center gap-1 transition-all">
                  Search <ChevronRight size={14} />
                </span>
              </Link>
            </motion.div>
          </motion.div>

          {/* Stats Row */}
          <motion.div
            className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-20 max-w-3xl mx-auto"
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
          >
            {[
              { label: 'Companies', value: stats?.total_companies || '50+', icon: Building2 },
              { label: 'Internships', value: stats?.active_internships || '200+', icon: Briefcase },
              { label: 'Students', value: stats?.total_students || '1K+', icon: Users },
              { label: 'Selected', value: stats?.selected_candidates || '150+', icon: Award },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="card p-5 text-center">
                <Icon size={20} className="text-primary-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-surface-900">{value}</div>
                <div className="text-sm text-surface-500">{label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── How It Works ───────────────────────────── */}
      <section id="how-it-works" className="py-24 bg-surface-50">
        <div className="page-container">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-surface-900 mb-4">How InternLink Works</h2>
            <p className="text-surface-500 text-lg max-w-xl mx-auto">Simple steps to connect talent with opportunity</p>
          </div>

          <div className="grid md:grid-cols-2 gap-16">
            {/* For Students */}
            <div>
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
                  <Users size={20} className="text-primary-600" />
                </div>
                <h3 className="text-xl font-bold text-surface-900">For Students</h3>
              </div>
              <div className="space-y-6">
                {[
                  { step: '01', title: 'Create your profile', desc: 'Add your skills, education, resume, and projects to stand out.' },
                  { step: '02', title: 'Browse & apply', desc: 'Filter internships by domain, location, stipend, and remote options.' },
                  { step: '03', title: 'Attend Google Meet interview', desc: 'Receive interview link via email and meet directly through the platform.' },
                  { step: '04', title: 'Get selected!', desc: 'Receive a selection email and start your internship journey.' },
                ].map(({ step, title, desc }) => (
                  <div key={step} className="flex gap-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-accent-500 rounded-xl flex items-center justify-center flex-shrink-0 text-white text-xs font-bold">
                      {step}
                    </div>
                    <div>
                      <h4 className="font-semibold text-surface-900 mb-1">{title}</h4>
                      <p className="text-surface-500 text-sm">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* For Companies */}
            <div>
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 bg-accent-100 rounded-xl flex items-center justify-center">
                  <Building2 size={20} className="text-accent-600" />
                </div>
                <h3 className="text-xl font-bold text-surface-900">For Companies</h3>
              </div>
              <div className="space-y-6">
                {[
                  { step: '01', title: 'Register your company', desc: 'Create a company profile with your details, culture, and industry.' },
                  { step: '02', title: 'Post internship listings', desc: 'Add roles with requirements, stipend, duration, and domain tags.' },
                  { step: '03', title: 'Review applicants', desc: 'Shortlist candidates, schedule Google Meet interviews seamlessly.' },
                  { step: '04', title: 'Select & notify', desc: 'Select candidates and automatically send offer emails.' },
                ].map(({ step, title, desc }) => (
                  <div key={step} className="flex gap-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-accent-500 to-primary-500 rounded-xl flex items-center justify-center flex-shrink-0 text-white text-xs font-bold">
                      {step}
                    </div>
                    <div>
                      <h4 className="font-semibold text-surface-900 mb-1">{title}</h4>
                      <p className="text-surface-500 text-sm">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ────────────────────────────────── */}
      <section id="features" className="py-24">
        <div className="page-container">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-surface-900 mb-4">Everything You Need</h2>
            <p className="text-surface-500 text-lg max-w-xl mx-auto">Powerful features to streamline the entire internship lifecycle</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Globe, title: 'Google Meet Integration', desc: 'Automatic meeting links created and emailed to candidates when interviews are scheduled.', color: 'bg-blue-50 text-blue-600' },
              { icon: Zap, title: 'Instant Email Notifications', desc: 'Beautiful HTML emails sent automatically for selection, rejection, and interview scheduling.', color: 'bg-yellow-50 text-yellow-600' },
              { icon: TrendingUp, title: 'Application Tracking', desc: 'Real-time status updates from pending → reviewing → shortlisted → selected.', color: 'bg-green-50 text-green-600' },
              { icon: Shield, title: 'Secure Authentication', desc: 'JWT-based auth with role-based access control for companies and students.', color: 'bg-purple-50 text-purple-600' },
              { icon: Search, title: 'Smart Search & Filters', desc: 'Filter by domain, location, stipend, remote status, duration, and skills.', color: 'bg-indigo-50 text-indigo-600' },
              { icon: Star, title: 'Rich Profiles', desc: 'Detailed company and student profiles with skills, portfolio, resume, and social links.', color: 'bg-pink-50 text-pink-600' },
            ].map(({ icon: Icon, title, desc, color }) => (
              <motion.div
                key={title}
                className="card-hover p-6"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4 }}
              >
                <div className={`w-11 h-11 ${color} rounded-xl flex items-center justify-center mb-4`}>
                  <Icon size={20} />
                </div>
                <h3 className="font-semibold text-surface-900 mb-2">{title}</h3>
                <p className="text-surface-500 text-sm leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Internships ────────────────────── */}
      {internships && internships.length > 0 && (
        <section className="py-24 bg-surface-50">
          <div className="page-container">
            <div className="flex items-end justify-between mb-12">
              <div>
                <h2 className="text-3xl font-bold text-surface-900 mb-2">Latest Opportunities</h2>
                <p className="text-surface-500">Fresh internships posted by top companies</p>
              </div>
              <Link to="/internships" className="btn-secondary">
                View All <ArrowRight size={16} />
              </Link>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {internships.slice(0, 6).map((internship: any) => (
                <Link key={internship.id} to={`/internships/${internship.id}`}>
                  <div className="card-hover p-6 h-full flex flex-col">
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-primary-100 to-accent-100 rounded-xl flex items-center justify-center font-bold text-primary-600">
                        {internship.company?.name?.[0] || 'C'}
                      </div>
                      {internship.is_remote && <span className="badge-success">Remote</span>}
                    </div>
                    <h3 className="font-semibold text-surface-900 mb-1">{internship.title}</h3>
                    <p className="text-sm text-surface-500 mb-3">{internship.company?.name}</p>
                    <div className="flex flex-wrap gap-2 mt-auto pt-4 border-t border-surface-100">
                      {internship.location && <span className="badge-surface">{internship.location}</span>}
                      {internship.duration_months && <span className="badge-surface">{internship.duration_months}mo</span>}
                      {internship.stipend_min && (
                        <span className="badge-primary">₹{internship.stipend_min.toLocaleString()}/mo</span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CTA ─────────────────────────────────────── */}
      <section className="py-24 bg-gradient-to-br from-primary-600 to-accent-700">
        <div className="page-container text-center">
          <h2 className="text-4xl font-bold text-white mb-4">Ready to Get Started?</h2>
          <p className="text-primary-200 text-lg mb-10 max-w-xl mx-auto">
            Join thousands of students and companies already using InternLink.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register?role=student" className="inline-flex items-center gap-2 px-8 py-3 bg-white text-primary-700 rounded-xl font-medium hover:bg-primary-50 transition-colors">
              Start as Student <ArrowRight size={18} />
            </Link>
            <Link to="/register?role=company" className="inline-flex items-center gap-2 px-8 py-3 bg-white/10 text-white border border-white/20 rounded-xl font-medium hover:bg-white/20 transition-colors">
              Start as Company <Building2 size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────── */}
      <footer className="bg-surface-900 text-surface-400 py-12">
        <div className="page-container">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-gradient-to-br from-primary-500 to-accent-500 rounded-lg flex items-center justify-center">
                <Briefcase size={14} className="text-white" />
              </div>
              <span className="font-bold text-white">InternLink</span>
            </div>
            <p className="text-sm">© 2024 InternLink. Connecting talent with opportunity.</p>
            <div className="flex gap-6 text-sm">
              <Link to="/internships" className="hover:text-white transition-colors">Internships</Link>
              <Link to="/login" className="hover:text-white transition-colors">Sign In</Link>
              <Link to="/register" className="hover:text-white transition-colors">Register</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
