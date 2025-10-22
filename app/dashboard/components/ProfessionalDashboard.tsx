'use client'

import React, { useState, useEffect } from 'react'
import { Plus, Users, Eye, Edit, Trash2, Filter, Search, Calendar, MapPin, DollarSign, Briefcase, Loader2 } from 'lucide-react'
import { JobPost } from '../../types/user'
import { jobApi, userApi, professionalApi, ApiError } from '../../utils/api'
import { useUser } from '../../contexts/UserContext'
import EditJobModal from './EditJobModal'

interface ProfessionalDashboardProps {
  onPostNewJob?: () => void
}

export default function ProfessionalDashboard({ onPostNewJob }: ProfessionalDashboardProps) {
  const { user } = useUser()
  const [activeTab, setActiveTab] = useState<'jobs' | 'applicants'>('jobs')
  const [selectedJob, setSelectedJob] = useState<JobPost | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all')
  const [jobPosts, setJobPosts] = useState<JobPost[]>([])
  const [loading, setLoading] = useState(true)
  const [applicants, setApplicants] = useState<any[]>([])
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingJob, setEditingJob] = useState<JobPost | null>(null)
  const [stats, setStats] = useState({
    totalJobs: 0,
    activeJobs: 0,
    totalApplications: 0,
    recentJobs: []
  })

  // Load statistics
  const loadStats = async () => {
    if (!user) return
    
    try {
      const response = await professionalApi.getStats(user._id)
      if (response.success) {
        setStats(response.stats)
      }
    } catch (error) {
      console.error('Error loading stats:', error)
    }
  }

  // Load job posts on component mount
  useEffect(() => {
    const loadJobPosts = async () => {
      if (!user) return
      
      try {
        setLoading(true)
        const response = await jobApi.getJobs({ postedBy: user._id })
        setJobPosts(response.jobs)
        await loadStats() // Load stats after jobs
        
        // Load applicants for all jobs
        const allApplicants: any[] = []
        for (const job of response.jobs) {
          if (job.applicants && job.applicants.length > 0) {
            for (const applicantId of job.applicants) {
              try {
                const userResponse = await userApi.getUserById(applicantId)
                allApplicants.push({
                  id: applicantId,
                  name: userResponse.user.name,
                  email: userResponse.user.email,
                  jobId: job._id,
                  jobTitle: job.title
                })
              } catch (error) {
                console.error('Error loading applicant:', error)
              }
            }
          }
        }
        setApplicants(allApplicants)
      } catch (error) {
        console.error('Error loading job posts:', error)
      } finally {
        setLoading(false)
      }
    }
    
    loadJobPosts()

    // Listen for job posted events
    const handleJobPosted = () => {
      console.log('Job posted event received, refreshing data...')
      loadJobPosts()
    }

    window.addEventListener('jobPosted', handleJobPosted)
    
    return () => {
      window.removeEventListener('jobPosted', handleJobPosted)
    }
  }, [user])

  const filteredJobs = jobPosts.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.shortDescription.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterStatus === 'all' || 
                         (filterStatus === 'active' && job.isActive) ||
                         (filterStatus === 'inactive' && !job.isActive)
    return matchesSearch && matchesFilter
  })

  const getJobApplicants = async (jobId: string) => {
    try {
      const job = await jobApi.getJobById(jobId)
      return job.job.applicants || []
    } catch (error) {
      console.error('Error loading applicants:', error)
      return []
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const handleEditJob = (job: JobPost) => {
    setEditingJob(job)
    setIsEditModalOpen(true)
  }

  const handleDeleteJob = async (jobId: string) => {
    if (!confirm('Are you sure you want to delete this job posting? This action cannot be undone.')) {
      return
    }

    try {
      const response = await fetch(`/api/jobs/${jobId}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Failed to delete job')
      }

      // Remove the job from the local state
      setJobPosts(jobPosts.filter(job => job._id !== jobId))
      alert('Job deleted successfully!')
    } catch (error) {
      console.error('Error deleting job:', error)
      alert('Failed to delete job. Please try again.')
    }
  }

  const handleJobUpdated = (updatedJob: JobPost) => {
    // Update the job in the local state
    setJobPosts(jobPosts.map(job => 
      job._id === updatedJob._id ? updatedJob : job
    ))
    setIsEditModalOpen(false)
    setEditingJob(null)
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <Loader2 size={32} className="animate-spin text-primary" />
          <span className="ml-2 text-text_secondary-light dark:text-text_secondary-dark">Loading dashboard...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-text_primary-light dark:text-text_primary-dark">
            Professional Dashboard
          </h1>
          <p className="text-text_secondary-light dark:text-text_secondary-dark mt-2">
            Manage your job postings and review applicants
          </p>
        </div>
        <button onClick={onPostNewJob} className="flex items-center gap-2 px-4 py-2 bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors font-medium">
          <Plus size={20} />
          Post New Job
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl p-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Briefcase className="text-primary" size={24} />
            </div>
            <div>
              <p className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark">
                {stats.totalJobs}
              </p>
              <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                Total Jobs Posted
              </p>
            </div>
          </div>
        </div>

        <div className="bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl p-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent/10 rounded-lg">
              <Users className="text-accent" size={24} />
            </div>
            <div>
              <p className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark">
                {stats.totalApplications}
              </p>
              <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                Total Applications
              </p>
            </div>
          </div>
        </div>

        <div className="bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl p-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-success/10 rounded-lg">
              <Eye className="text-success" size={24} />
            </div>
            <div>
              <p className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark">
                {stats.activeJobs}
              </p>
              <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                Active Jobs
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-surface-light dark:bg-surface-dark p-1 rounded-lg w-fit">
        <button
          onClick={() => setActiveTab('jobs')}
          className={`px-4 py-2 rounded-md font-medium transition-colors ${
            activeTab === 'jobs'
              ? 'bg-primary text-black'
              : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark'
          }`}
        >
          My Jobs
        </button>
        <button
          onClick={() => setActiveTab('applicants')}
          className={`px-4 py-2 rounded-md font-medium transition-colors ${
            activeTab === 'applicants'
              ? 'bg-primary text-black'
              : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark'
          }`}
        >
          Applicants
        </button>
      </div>

      {/* Jobs Tab */}
      {activeTab === 'jobs' && (
        <div>
          {/* Search and Filter */}
          <div className="flex gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text_secondary-light dark:text-text_secondary-dark" size={20} />
              <input
                type="text"
                placeholder="Search jobs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-border-light dark:border-border-dark rounded-lg bg-background-light dark:bg-background-dark text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="px-4 py-2 border border-border-light dark:border-border-dark rounded-lg bg-background-light dark:bg-background-dark text-text_primary-light dark:text-text_primary-dark focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="all">All Jobs</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {/* Jobs List */}
          <div className="space-y-4">
            {filteredJobs.map((job) => (
              <div
                key={job._id}
                className="bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 border border-border-light/50 dark:border-border-dark/50 rounded-2xl p-6 hover:shadow-xl hover:border-primary/20 transition-all duration-300 hover:scale-[1.02] group"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-semibold text-text_primary-light dark:text-text_primary-dark">
                        {job.title}
                      </h3>
                      <span className={`px-3 py-1.5 text-xs font-semibold rounded-full border ${
                        job.isActive 
                          ? 'bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20' 
                          : 'bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/20'
                      }`}>
                        {job.isActive ? '✓ Active' : '○ Inactive'}
                      </span>
                    </div>
                    
                    <p className="text-text_secondary-light dark:text-text_secondary-dark mb-3">
                      {job.shortDescription}
                    </p>

                    <div className="flex items-center gap-6 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                      <div className="flex items-center gap-1">
                        <Briefcase size={16} />
                        {job.jobType}
                      </div>
                      {job.location && (
                        <div className="flex items-center gap-1">
                          <MapPin size={16} />
                          {job.location}
                        </div>
                      )}
                      {job.salary && (
                        <div className="flex items-center gap-1">
                          <DollarSign size={16} />
                          {job.salary}
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <Calendar size={16} />
                        Posted {formatDate(job.createdAt)}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mt-4">
                      {job.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="px-3 py-1.5 bg-gradient-to-r from-primary/10 to-primary/20 text-primary text-xs font-medium rounded-full border border-primary/20 hover:from-primary/20 hover:to-primary/30 transition-all duration-200"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 ml-4">
                    <div className="text-right">
                      <p className="text-sm font-medium text-text_primary-light dark:text-text_primary-dark">
                        {job.applicants?.length || 0} applicants
                      </p>
                      <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                        {job.applicants?.length || 0} new
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => setSelectedJob(job)}
                        className="p-2.5 hover:bg-primary/10 rounded-xl transition-all duration-200 hover:scale-105 group"
                        title="View Details"
                      >
                        <Eye size={18} className="text-text_secondary-light dark:text-text_secondary-dark group-hover:text-primary transition-colors" />
                      </button>
                      <button 
                        onClick={() => handleEditJob(job)}
                        className="p-2.5 hover:bg-accent/10 rounded-xl transition-all duration-200 hover:scale-105 group"
                        title="Edit Job"
                      >
                        <Edit size={18} className="text-text_secondary-light dark:text-text_secondary-dark group-hover:text-accent transition-colors" />
                      </button>
                      <button 
                        onClick={() => handleDeleteJob(job._id)}
                        className="p-2.5 hover:bg-danger/10 rounded-xl transition-all duration-200 hover:scale-105 group"
                        title="Delete Job"
                      >
                        <Trash2 size={18} className="text-text_secondary-light dark:text-text_secondary-dark group-hover:text-danger transition-colors" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Applicants Tab */}
      {activeTab === 'applicants' && (
        <div>
          <div className="bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl p-6">
            <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-4">
              Recent Applicants
            </h3>
            <div className="space-y-4">
              {applicants.map((applicant) => (
                <div
                  key={applicant.id}
                  className="flex items-center justify-between p-4 border border-border-light dark:border-border-dark rounded-lg"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                      <Users className="text-primary" size={24} />
                    </div>
                    <div>
                      <h4 className="font-medium text-text_primary-light dark:text-text_primary-dark">
                        {applicant.name}
                      </h4>
                      <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                        {applicant.email}
                      </p>
                      <div className="flex items-center gap-4 mt-1 text-xs text-text_secondary-light dark:text-text_secondary-dark">
                        <span>{applicant.experience} experience</span>
                        <span>Applied {formatDate(applicant.appliedAt)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex gap-1">
                      {applicant.skills.slice(0, 3).map((skill: string, index: number) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-accent/10 text-accent text-xs rounded-md"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      applicant.status === 'pending'
                        ? 'bg-warning/10 text-warning'
                        : 'bg-success/10 text-success'
                    }`}>
                      {applicant.status}
                    </span>
                    <button className="px-3 py-1 bg-primary text-black text-sm rounded-lg hover:bg-primary/90 transition-colors">
                      View Profile
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Edit Job Modal */}
      <EditJobModal
        job={editingJob}
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false)
          setEditingJob(null)
        }}
        onSave={handleJobUpdated}
      />
    </div>
  )
}
