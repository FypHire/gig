'use client'

import React, { useState, useEffect } from 'react'
import { Plus, Users, Eye, Edit, Trash2, Filter, Search, Calendar, MapPin, DollarSign, Briefcase, Loader2, FileText, CheckCircle } from 'lucide-react'
import { JobPost } from '../../types/user'
import { jobApi, userApi, professionalApi, ApiError } from '../../utils/api'
import { useUser } from '../../contexts/UserContext'
import EditJobModal from './EditJobModal'
import JobApplicantsPage from './JobApplicantsPage'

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
  const [viewingApplicants, setViewingApplicants] = useState<JobPost | null>(null)

  // Show login prompt if user is not logged in
  if (!user) {
    return (
      <div className="w-full max-w-6xl mx-auto">
        <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-8 text-center">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Briefcase size={40} className="text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-4">
            Please Login
          </h2>
          <p className="text-text_secondary-light dark:text-text_secondary-dark mb-6">
            You need to be logged in to access your professional dashboard and manage job postings.
          </p>
          <button
            onClick={() => window.location.href = '/'}
            className="px-6 py-3 bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors font-medium"
          >
            Go to Login Page
          </button>
        </div>
      </div>
    )
  }

  // Load job posts on component mount
  useEffect(() => {
    const loadJobPosts = async () => {
      if (!user) return
      
      try {
        setLoading(true)
        const response = await jobApi.getJobs({ postedBy: user._id })
        setJobPosts(response.jobs)
        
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

  const handleViewApplicants = (job: JobPost) => {
    setViewingApplicants(job)
  }

  const handleBackFromApplicants = () => {
    setViewingApplicants(null)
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

  // Show applicants page if viewing applicants
  if (viewingApplicants) {
    return (
      <JobApplicantsPage
        jobId={viewingApplicants._id}
        jobTitle={viewingApplicants.title}
        company={viewingApplicants.company || 'Unknown Company'}
        onBack={handleBackFromApplicants}
      />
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
            {filteredJobs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 px-6">
                <div className="w-24 h-24 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center mb-6">
                  <Briefcase size={48} className="text-primary" />
                </div>
                <h3 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-3">
                  {searchTerm || filterStatus !== 'all' ? 'No jobs found' : 'No job postings yet'}
                </h3>
                <p className="text-text_secondary-light dark:text-text_secondary-dark text-center mb-8 max-w-md">
                  {searchTerm || filterStatus !== 'all' 
                    ? 'Try adjusting your search terms or filters to find what you\'re looking for.'
                    : 'Start building your team by posting your first job opportunity. Reach qualified candidates and grow your organization.'
                  }
                </p>
                {!searchTerm && filterStatus === 'all' && (
                  <div className="flex flex-col sm:flex-row gap-4">
                    <button 
                      onClick={onPostNewJob}
                      className="flex items-center gap-2 px-6 py-3 bg-primary text-black rounded-lg hover:bg-primary/90 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:scale-105"
                    >
                      <Plus size={20} />
                      Post Your First Job
                    </button>
                    <button 
                      onClick={() => setSearchTerm('')}
                      className="flex items-center gap-2 px-6 py-3 border border-border-light dark:border-border-dark text-text_primary-light dark:text-text_primary-dark rounded-lg hover:bg-surface-light dark:hover:bg-surface-dark transition-all duration-200 font-medium"
                    >
                      <Search size={20} />
                      Browse Jobs
                    </button>
                  </div>
                )}
                {(searchTerm || filterStatus !== 'all') && (
                  <button 
                    onClick={() => {
                      setSearchTerm('')
                      setFilterStatus('all')
                    }}
                    className="flex items-center gap-2 px-6 py-3 border border-border-light dark:border-border-dark text-text_primary-light dark:text-text_primary-dark rounded-lg hover:bg-surface-light dark:hover:bg-surface-dark transition-all duration-200 font-medium"
                  >
                    <Filter size={20} />
                    Clear Filters
                  </button>
                )}
                
                {/* Tips Section */}
                {!searchTerm && filterStatus === 'all' && (
                  <div className="mt-12 w-full max-w-2xl">
                    <h4 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-6 text-center">
                      Get Started with Job Posting
                    </h4>
                    <div className="grid md:grid-cols-3 gap-6">
                      <div className="text-center p-4 rounded-xl bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20">
                        <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-3">
                          <FileText size={24} className="text-primary" />
                        </div>
                        <h5 className="font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                          Write Clear Descriptions
                        </h5>
                        <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                          Be specific about role requirements and company culture
                        </p>
                      </div>
                      <div className="text-center p-4 rounded-xl bg-gradient-to-br from-accent/5 to-accent/10 border border-accent/20">
                        <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Users size={24} className="text-accent" />
                        </div>
                        <h5 className="font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                          Attract Quality Candidates
                        </h5>
                        <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                          Use relevant skills and hashtags to reach the right people
                        </p>
                      </div>
                      <div className="text-center p-4 rounded-xl bg-gradient-to-br from-success/5 to-success/10 border border-success/20">
                        <div className="w-12 h-12 bg-success/20 rounded-full flex items-center justify-center mx-auto mb-3">
                          <CheckCircle size={24} className="text-success" />
                        </div>
                        <h5 className="font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                          Review Applications
                        </h5>
                        <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                          Manage and respond to applicants from your dashboard
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              filteredJobs.map((job) => (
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
                        onClick={() => handleViewApplicants(job)}
                        className="p-2.5 hover:bg-primary/10 rounded-xl transition-all duration-200 hover:scale-105 group"
                        title="View Applicants"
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
            ))
            )}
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
              {applicants.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 px-6">
                  <div className="w-16 h-16 bg-gradient-to-br from-accent/20 to-accent/10 rounded-full flex items-center justify-center mb-4">
                    <Users size={32} className="text-accent" />
                  </div>
                  <h4 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                    No applicants yet
                  </h4>
                  <p className="text-text_secondary-light dark:text-text_secondary-dark text-center mb-6 max-w-sm">
                    When you post jobs, applicants will appear here. You can review their profiles and manage applications.
                  </p>
                  <button 
                    onClick={() => setActiveTab('jobs')}
                    className="flex items-center gap-2 px-4 py-2 bg-primary text-black rounded-lg hover:bg-primary/90 transition-all duration-200 font-medium"
                  >
                    <Briefcase size={16} />
                    View Job Postings
                  </button>
                </div>
              ) : (
                applicants.map((applicant) => (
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
                ))
              )}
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
