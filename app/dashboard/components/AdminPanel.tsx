'use client'

import React, { useState, useEffect } from 'react'
import { CheckCircle, XCircle, Eye, Building, User, Mail, Globe, FileText, Clock, Shield, Loader2, Building2, Users, BookOpen } from 'lucide-react'
import { ProfessionalDetails } from '../../types/user'
import { professionalApi, ApiError } from '../../utils/api'
import { useUserStore as useUser } from '../../stores/userStore'
import CollegeManagement from './CollegeManagement'
import CourseManagement from './CourseManagement'
import JobOpeningEditor from './JobOpeningEditor'

export default function AdminPanel() {
  const { user } = useUser()
  const [verifications, setVerifications] = useState<any[]>([])
  const [selectedVerification, setSelectedVerification] = useState<any>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [activeSection, setActiveSection] = useState<'verifications' | 'colleges' | 'courses' | 'job-openings'>('verifications')
  const [showJobEditor, setShowJobEditor] = useState(false)
  const [editingJob, setEditingJob] = useState<any>(null)
  const [jobOpenings, setJobOpenings] = useState<any[]>([])
  const [loadingJobs, setLoadingJobs] = useState(false)
  const [activeTab, setActiveTab] = useState<'pending' | 'approved' | 'rejected'>('pending')
  const [stats, setStats] = useState({
    pending: 0,
    approvedThisWeek: 0,
    rejectedThisWeek: 0
  })

  // Load verifications based on active tab
  const loadVerifications = async (status: string) => {
    try {
      setLoading(true)
      const response = await professionalApi.getPendingVerifications({ status })
      setVerifications(response.professionals)
    } catch (error) {
      console.error(`Error loading ${status} verifications:`, error)
    } finally {
      setLoading(false)
    }
  }

  // Load stats on component mount
  useEffect(() => {
    const loadStats = async () => {
      try {
        // Load all verification types for stats
        const [pendingResponse, approvedResponse, rejectedResponse] = await Promise.all([
          professionalApi.getPendingVerifications({ status: 'pending' }),
          professionalApi.getPendingVerifications({ status: 'approved' }),
          professionalApi.getPendingVerifications({ status: 'rejected' })
        ])
        
        // Calculate this week's stats
        const oneWeekAgo = new Date()
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
        
        const approvedThisWeek = approvedResponse.professionals.filter((p: any) => 
          new Date(p.professionalDetails.submittedAt) >= oneWeekAgo
        ).length
        
        const rejectedThisWeek = rejectedResponse.professionals.filter((p: any) => 
          new Date(p.professionalDetails.submittedAt) >= oneWeekAgo
        ).length
        
        setStats({
          pending: pendingResponse.professionals.length,
          approvedThisWeek,
          rejectedThisWeek
        })
      } catch (error) {
        console.error('Error loading stats:', error)
      }
    }

    loadStats()
  }, [])

  // Load verifications when active tab changes
  useEffect(() => {
    loadVerifications(activeTab)
  }, [activeTab])

  // Load job openings when section changes
  useEffect(() => {
    if (activeSection === 'job-openings') {
      loadJobOpenings()
    }
  }, [activeSection])

  const loadJobOpenings = async () => {
    setLoadingJobs(true)
    try {
      const response = await fetch('/api/job-openings?limit=100')
      const data = await response.json()
      if (data.success) {
        setJobOpenings(data.data)
      }
    } catch (error) {
      console.error('Error loading job openings:', error)
    } finally {
      setLoadingJobs(false)
    }
  }

  const handleDeleteJob = async (jobId: string) => {
    if (!confirm('Are you sure you want to delete this job opening?')) return

    try {
      const response = await fetch(`/api/job-openings/${jobId}`, {
        method: 'DELETE'
      })
      const data = await response.json()
      if (data.success) {
        alert('Job opening deleted successfully')
        loadJobOpenings()
      }
    } catch (error) {
      console.error('Error deleting job opening:', error)
      alert('Failed to delete job opening')
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getTimeAgo = (dateString: string) => {
    const now = new Date()
    const submitted = new Date(dateString)
    const diffInHours = Math.floor((now.getTime() - submitted.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 1) return 'Just now'
    if (diffInHours < 24) return `${diffInHours} hours ago`
    const diffInDays = Math.floor(diffInHours / 24)
    return `${diffInDays} days ago`
  }

  const handleApprove = async (verificationId: string) => {
    setIsProcessing(true)
    try {
      await professionalApi.updateVerificationStatus(verificationId, 'approved', user?._id)
      
      // Reload current tab data
      await loadVerifications(activeTab)
      
      // Update stats
      setStats(prev => ({
        ...prev,
        pending: activeTab === 'pending' ? prev.pending - 1 : prev.pending,
        approvedThisWeek: prev.approvedThisWeek + 1
      }))
      
      console.log('Approved verification:', verificationId)
      alert('Professional account approved! User will be notified via email.')
      
      if (selectedVerification?._id === verificationId) {
        setSelectedVerification(null)
      }
    } catch (error) {
      console.error('Error approving verification:', error)
      alert('Failed to approve verification. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleReject = async (verificationId: string) => {
    setIsProcessing(true)
    try {
      await professionalApi.updateVerificationStatus(verificationId, 'rejected', user?._id)
      
      // Reload current tab data
      await loadVerifications(activeTab)
      
      // Update stats
      setStats(prev => ({
        ...prev,
        pending: activeTab === 'pending' ? prev.pending - 1 : prev.pending,
        rejectedThisWeek: prev.rejectedThisWeek + 1
      }))
      
      console.log('Rejected verification:', verificationId)
      alert('Professional account rejected. User will be notified via email.')
      
      if (selectedVerification?._id === verificationId) {
        setSelectedVerification(null)
      }
    } catch (error) {
      console.error('Error rejecting verification:', error)
      alert('Failed to reject verification. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <Loader2 size={32} className="animate-spin text-primary" />
          <span className="ml-2 text-text_secondary-light dark:text-text_secondary-dark">Loading admin panel...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-primary/10 rounded-xl">
            <Shield className="text-primary" size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-text_primary-light dark:text-text_primary-dark">
              Admin Panel
            </h1>
            <p className="text-text_secondary-light dark:text-text_secondary-dark">
              Manage platform settings and verifications
            </p>
          </div>
        </div>

        {/* Section Navigation */}
        <div className="flex gap-2 bg-surface-light dark:bg-surface-dark p-1 rounded-lg w-fit">
          <button
            onClick={() => setActiveSection('verifications')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-colors ${
              activeSection === 'verifications'
                ? 'bg-primary text-black'
                : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark'
            }`}
          >
            <Users size={18} />
            Professional Verifications
          </button>
          <button
            onClick={() => setActiveSection('colleges')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-colors ${
              activeSection === 'colleges'
                ? 'bg-primary text-black'
                : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark'
            }`}
          >
            <Building2 size={18} />
            Colleges
          </button>
          <button
            onClick={() => setActiveSection('courses')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-colors ${
              activeSection === 'courses'
                ? 'bg-primary text-black'
                : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark'
            }`}
          >
            <BookOpen size={18} />
            Courses
          </button>
          <button
            onClick={() => setActiveSection('job-openings')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-colors ${
              activeSection === 'job-openings'
                ? 'bg-primary text-black'
                : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark'
            }`}
          >
            <FileText size={18} />
            Job Openings
          </button>
        </div>
      </div>

      {/* Render based on active section */}
      {activeSection === 'colleges' ? (
        <CollegeManagement />
      ) : activeSection === 'courses' ? (
        <CourseManagement />
      ) : activeSection === 'job-openings' ? (
        <div>
          {/* Job Openings Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark">
                Job Openings Management
              </h2>
              <p className="text-text_secondary-light dark:text-text_secondary-dark">
                Create and manage job opening posts
              </p>
            </div>
            <button
              onClick={() => {
                setEditingJob(null)
                setShowJobEditor(true)
              }}
              className="px-4 py-2 bg-primary hover:bg-primary/90 text-black rounded-lg font-semibold transition-colors flex items-center gap-2"
            >
              <FileText size={18} />
              Create Job Opening
            </button>
          </div>

          {/* Job Openings List */}
          {loadingJobs ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="animate-spin text-primary" size={32} />
            </div>
          ) : jobOpenings.length === 0 ? (
            <div className="text-center py-12 bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark">
              <FileText className="mx-auto text-text_secondary-light dark:text-text_secondary-dark mb-4" size={48} />
              <h3 className="text-lg font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                No job openings yet
              </h3>
              <p className="text-text_secondary-light dark:text-text_secondary-dark mb-4">
                Create your first job opening post
              </p>
              <button
                onClick={() => {
                  setEditingJob(null)
                  setShowJobEditor(true)
                }}
                className="px-6 py-2 bg-primary hover:bg-primary/90 text-black rounded-lg font-semibold transition-colors"
              >
                Create Job Opening
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {jobOpenings.map((job) => (
                <div
                  key={job._id}
                  className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark p-6"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark">
                          {job.title}
                        </h3>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          job.status === 'active' ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300' :
                          job.status === 'closing-soon' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300' :
                          job.status === 'expired' ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300' :
                          'bg-gray-100 dark:bg-gray-900/30 text-gray-800 dark:text-gray-300'
                        }`}>
                          {job.status}
                          {job.daysUntilDeadline !== undefined && job.daysUntilDeadline >= 0 && (
                            ` (${job.daysUntilDeadline} days left)`
                          )}
                        </span>
                      </div>
                      <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mb-2">
                        {job.company} • {job.location} • {job.jobType}
                      </p>
                      <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mb-3">
                        {job.excerpt}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-text_secondary-light dark:text-text_secondary-dark">
                        <span>👁️ {job.views} views</span>
                        <span>📝 {job.applications} applications</span>
                        {job.deadline && (
                          <span>📅 Deadline: {new Date(job.deadline).toLocaleDateString()}</span>
                        )}
                      </div>
                      {job.tags && job.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {job.tags.map((tag: string, idx: number) => (
                            <span key={idx} className="px-2 py-1 bg-primary/20 text-primary rounded text-xs">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => {
                          setEditingJob(job)
                          setShowJobEditor(true)
                        }}
                        className="px-3 py-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg transition-colors text-sm"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteJob(job._id)}
                        className="px-3 py-2 bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 rounded-lg transition-colors text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Job Opening Editor Modal */}
          <JobOpeningEditor
            isOpen={showJobEditor}
            onClose={() => {
              setShowJobEditor(false)
              setEditingJob(null)
            }}
            onSave={() => {
              loadJobOpenings()
            }}
            editingJob={editingJob}
            userId={user?._id || ''}
          />
        </div>
      ) : (
        <>
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl p-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-warning/10 rounded-lg">
              <Clock className="text-warning" size={24} />
            </div>
            <div>
              <p className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark">
                {stats.pending}
              </p>
              <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                Pending Reviews
              </p>
            </div>
          </div>
        </div>

        <div className="bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl p-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-success/10 rounded-lg">
              <CheckCircle className="text-success" size={24} />
            </div>
            <div>
              <p className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark">
                {stats.approvedThisWeek}
              </p>
              <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                Approved This Week
              </p>
            </div>
          </div>
        </div>

        <div className="bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl p-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-danger/10 rounded-lg">
              <XCircle className="text-danger" size={24} />
            </div>
            <div>
              <p className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark">
                {stats.rejectedThisWeek}
              </p>
              <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                Rejected This Week
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-surface-light dark:bg-surface-dark p-1 rounded-lg w-fit">
        <button
          onClick={() => setActiveTab('pending')}
          className={`px-4 py-2 rounded-md font-medium transition-colors ${
            activeTab === 'pending'
              ? 'bg-primary text-black'
              : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark'
          }`}
        >
          Pending ({stats.pending})
        </button>
        <button
          onClick={() => setActiveTab('approved')}
          className={`px-4 py-2 rounded-md font-medium transition-colors ${
            activeTab === 'approved'
              ? 'bg-primary text-black'
              : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark'
          }`}
        >
          Approved
        </button>
        <button
          onClick={() => setActiveTab('rejected')}
          className={`px-4 py-2 rounded-md font-medium transition-colors ${
            activeTab === 'rejected'
              ? 'bg-primary text-black'
              : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark'
          }`}
        >
          Rejected
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Verifications List */}
        <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light/50 dark:border-border-dark/50 overflow-hidden">
          <div className="p-6 border-b border-border-light dark:border-border-dark">
            <h2 className="text-xl font-semibold text-text_primary-light dark:text-text_primary-dark">
              {activeTab === 'pending' ? 'Pending Verifications' : 
               activeTab === 'approved' ? 'Approved Verifications' : 'Rejected Verifications'}
            </h2>
            <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mt-1">
              {verifications.length} {activeTab} verification{verifications.length !== 1 ? 's' : ''}
            </p>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {verifications.length === 0 ? (
              <div className="p-8 text-center">
                {activeTab === 'pending' ? (
                  <>
                    <CheckCircle className="text-success mx-auto mb-4" size={48} />
                    <h3 className="text-lg font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                      All caught up!
                    </h3>
                    <p className="text-text_secondary-light dark:text-text_secondary-dark">
                      No pending verification requests.
                    </p>
                  </>
                ) : (
                  <>
                    <Eye className="text-text_secondary-light dark:text-text_secondary-dark mx-auto mb-4" size={48} />
                    <h3 className="text-lg font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                      No {activeTab} verifications
                    </h3>
                    <p className="text-text_secondary-light dark:text-text_secondary-dark">
                      No {activeTab} verification requests found.
                    </p>
                  </>
                )}
              </div>
            ) : (
              verifications.map((verification) => (
                <div
                  key={verification._id}
                  className={`p-4 border-b border-border-light dark:border-border-dark cursor-pointer transition-colors ${
                    selectedVerification?._id === verification._id
                      ? 'bg-primary/5 border-primary/20'
                      : 'hover:bg-background-light dark:hover:bg-background-dark'
                  }`}
                  onClick={() => setSelectedVerification(verification)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-medium text-text_primary-light dark:text-text_primary-dark">
                          {verification.name}
                        </h3>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          verification.professionalDetails.status === 'pending'
                            ? 'bg-warning/10 text-warning'
                            : verification.professionalDetails.status === 'approved'
                            ? 'bg-success/10 text-success'
                            : 'bg-danger/10 text-danger'
                        }`}>
                          {verification.professionalDetails.status}
                        </span>
                      </div>
                      <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mb-2">
                        {verification.professionalDetails.designation} at {verification.professionalDetails.companyName}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-text_secondary-light dark:text-text_secondary-dark">
                        <span>Submitted {getTimeAgo(verification.professionalDetails.submittedAt!)}</span>
                        <span>{verification.email}</span>
                      </div>
                    </div>
                    <Eye className="text-text_secondary-light dark:text-text_secondary-dark" size={16} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Verification Details */}
        <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light/50 dark:border-border-dark/50 overflow-hidden">
          {selectedVerification ? (
            <>
              <div className="p-6 border-b border-border-light dark:border-border-dark">
                <h2 className="text-xl font-semibold text-text_primary-light dark:text-text_primary-dark">
                  Verification Details
                </h2>
                <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mt-1">
                  Review the information provided
                </p>
              </div>

              <div className="p-6 space-y-6">
                {/* User Info */}
                <div>
                  <h3 className="font-medium text-text_primary-light dark:text-text_primary-dark mb-3">
                    User Information
                  </h3>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <User size={16} className="text-text_secondary-light dark:text-text_secondary-dark" />
                      <span className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Name:</span>
                      <span className="text-sm text-text_primary-light dark:text-text_primary-dark">{selectedVerification.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail size={16} className="text-text_secondary-light dark:text-text_secondary-dark" />
                      <span className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Email:</span>
                      <span className="text-sm text-text_primary-light dark:text-text_primary-dark">{selectedVerification.email}</span>
                    </div>
                  </div>
                </div>

                {/* Company Info */}
                <div>
                  <h3 className="font-medium text-text_primary-light dark:text-text_primary-dark mb-3">
                    Company Information
                  </h3>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Building size={16} className="text-text_secondary-light dark:text-text_secondary-dark" />
                      <span className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Company:</span>
                      <span className="text-sm text-text_primary-light dark:text-text_primary-dark">{selectedVerification.professionalDetails.companyName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <User size={16} className="text-text_secondary-light dark:text-text_secondary-dark" />
                      <span className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Role:</span>
                      <span className="text-sm text-text_primary-light dark:text-text_primary-dark">{selectedVerification.professionalDetails.designation}</span>
                    </div>
                    {selectedVerification.professionalDetails.companyWebsite && (
                      <div className="flex items-center gap-2">
                        <Globe size={16} className="text-text_secondary-light dark:text-text_secondary-dark" />
                        <span className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Website:</span>
                        <a 
                          href={selectedVerification.professionalDetails.companyWebsite}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-primary hover:underline"
                        >
                          {selectedVerification.professionalDetails.companyWebsite}
                        </a>
                      </div>
                    )}
                    {selectedVerification.professionalDetails.companyEmail && (
                      <div className="flex items-center gap-2">
                        <Mail size={16} className="text-text_secondary-light dark:text-text_secondary-dark" />
                        <span className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Company Email:</span>
                        <span className="text-sm text-text_primary-light dark:text-text_primary-dark">{selectedVerification.professionalDetails.companyEmail}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Business Proof */}
                <div>
                  <h3 className="font-medium text-text_primary-light dark:text-text_primary-dark mb-3">
                    Business Proof
                  </h3>
                  <div className="flex items-center gap-2">
                    <FileText size={16} className="text-text_secondary-light dark:text-text_secondary-dark" />
                    <a 
                      href={selectedVerification.professionalDetails.proofLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary hover:underline"
                    >
                      {selectedVerification.professionalDetails.proofLink}
                    </a>
                  </div>
                </div>

                {/* Submission Info */}
                <div>
                  <h3 className="font-medium text-text_primary-light dark:text-text_primary-dark mb-3">
                    Submission Details
                  </h3>
                  <div className="flex items-center gap-2">
                    <Clock size={16} className="text-text_secondary-light dark:text-text_secondary-dark" />
                    <span className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                      Submitted on {formatDate(selectedVerification.professionalDetails.submittedAt!)}
                    </span>
                  </div>
                </div>

                {/* Action Buttons - Only show for pending verifications */}
                {selectedVerification.professionalDetails.status === 'pending' && (
                  <div className="flex gap-3 pt-4 border-t border-border-light dark:border-border-dark">
                    <button
                      onClick={() => handleReject(selectedVerification._id)}
                      disabled={isProcessing}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border border-danger text-danger rounded-lg hover:bg-danger/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                    >
                      <XCircle size={18} />
                      Reject
                    </button>
                    <button
                      onClick={() => handleApprove(selectedVerification._id)}
                      disabled={isProcessing}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-primary text-black rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                    >
                      <CheckCircle size={18} />
                      Approve
                    </button>
                  </div>
                )}

                {/* Status Info for approved/rejected verifications */}
                {selectedVerification.professionalDetails.status !== 'pending' && (
                  <div className="pt-4 border-t border-border-light dark:border-border-dark">
                    <div className="flex items-center gap-2">
                      {selectedVerification.professionalDetails.status === 'approved' ? (
                        <CheckCircle className="text-success" size={18} />
                      ) : (
                        <XCircle className="text-danger" size={18} />
                      )}
                      <span className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                        {selectedVerification.professionalDetails.status === 'approved' ? 'Approved' : 'Rejected'} on{' '}
                        {selectedVerification.professionalDetails.reviewedAt 
                          ? formatDate(selectedVerification.professionalDetails.reviewedAt)
                          : 'Unknown date'
                        }
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="p-8 text-center">
              <Eye className="text-text_secondary-light dark:text-text_secondary-dark mx-auto mb-4" size={48} />
              <h3 className="text-lg font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                Select a verification
              </h3>
              <p className="text-text_secondary-light dark:text-text_secondary-dark">
                Choose a pending verification from the list to review details.
              </p>
            </div>
          )}
        </div>
      </div>
        </>
      )}
    </div>
  )
}
