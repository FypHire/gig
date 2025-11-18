'use client'

import React, { useState, useEffect } from 'react'
import { ArrowLeft, Users, Mail, Phone, MapPin, Calendar, FileText, Download, Eye, CheckCircle, XCircle, Clock, Filter, Search, ChevronRight, Calendar as CalendarIcon, RefreshCw } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { jobApi, userApi } from '../../utils/api'

interface RoundStatus {
  roundNumber: number
  roundName: string
  status: 'pending' | 'shortlisted' | 'rejected' | 'completed'
  scheduledDate?: string
  completedDate?: string
  notes?: string
}

interface Applicant {
  userId: string
  name: string
  email: string
  appliedAt: string
  status: 'pending' | 'reviewed' | 'accepted' | 'rejected'
  resume?: string
  coverLetter?: string
  phone?: string
  experience?: string
  currentRound?: number
  roundStatuses?: RoundStatus[]
  nextRoundDate?: string
  customQuestionAnswers?: { [key: string]: string }
}

interface JobApplicantsPageProps {
  jobId: string
  jobTitle: string
  company: string
  onBack?: () => void
}

export default function JobApplicantsPage({ jobId, jobTitle, company, onBack }: JobApplicantsPageProps) {
  const router = useRouter()
  const [applicants, setApplicants] = useState<Applicant[]>([])
  const [jobDetails, setJobDetails] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [selectedApplicant, setSelectedApplicant] = useState<Applicant | null>(null)
  const [showDetails, setShowDetails] = useState(false)
  const [selectedRound, setSelectedRound] = useState<number | null>(null)
  const [scheduledDate, setScheduledDate] = useState('')
  const [roundNotes, setRoundNotes] = useState('')

  useEffect(() => {
    loadJobApplicants()
  }, [jobId])

  const loadJobApplicants = async () => {
    try {
      setLoading(true)
      
      // Get applicants for this job (includes job details)
      const applicantsResponse = await fetch(`/api/jobs/${jobId}/applicants`)
      if (applicantsResponse.ok) {
        const data = await applicantsResponse.json()
        if (data.success) {
          setApplicants(data.applicants)
          // Set job details from the applicants response
          setJobDetails({
            title: data.jobTitle,
            company: data.company,
            interviewRounds: data.interviewRounds || 0,
            roundDetails: data.roundDetails || [],
            customQuestions: data.customQuestions || []
          })
        }
      }
      
      // Also get full job details for any additional info
      const jobResponse = await jobApi.getJobById(jobId)
      setJobDetails((prev: any) => ({
        ...prev,
        ...jobResponse.job,
        interviewRounds: jobResponse.job.interviewRounds || prev?.interviewRounds || 0,
        roundDetails: jobResponse.job.roundDetails || prev?.roundDetails || [],
        customQuestions: jobResponse.job.customQuestions || prev?.customQuestions || []
      }))
    } catch (error) {
      console.error('Error loading job applicants:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleStatusUpdate = async (applicantId: string, newStatus: string) => {
    try {
      // Update applicant status
      const response = await fetch(`/api/jobs/${jobId}/applicants`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicantId, status: newStatus })
      })

      if (response.ok) {
        await loadJobApplicants() // Reload to get updated data
        // Refresh selected applicant if modal is open
        if (selectedApplicant) {
          const updatedApplicantsResponse = await fetch(`/api/jobs/${jobId}/applicants`)
          if (updatedApplicantsResponse.ok) {
            const updatedData = await updatedApplicantsResponse.json()
            if (updatedData.success) {
              const updatedApplicant = updatedData.applicants.find((a: any) => a.userId === selectedApplicant.userId)
              if (updatedApplicant) {
                setSelectedApplicant(updatedApplicant)
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('Error updating applicant status:', error)
    }
  }

  const handleRoundUpdate = async (applicantId: string, roundNumber: number, roundStatus: string, scheduledDate?: string, notes?: string) => {
    try {
      const response = await fetch(`/api/jobs/${jobId}/applicants`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicantId,
          roundUpdate: {
            roundNumber,
            roundStatus,
            scheduledDate,
            notes
          },
          nextRoundDate: scheduledDate || undefined
        })
      })

      if (response.ok) {
        await loadJobApplicants()
        // Refresh selected applicant data
        const updatedApplicantsResponse = await fetch(`/api/jobs/${jobId}/applicants`)
        if (updatedApplicantsResponse.ok) {
          const updatedData = await updatedApplicantsResponse.json()
          if (updatedData.success) {
            const updatedApplicant = updatedData.applicants.find((a: any) => a.userId === applicantId)
            if (updatedApplicant) {
              setSelectedApplicant(updatedApplicant)
            }
          }
        }
        setSelectedRound(null)
        setScheduledDate('')
        setRoundNotes('')
      }
    } catch (error) {
      console.error('Error updating round status:', error)
    }
  }

  const filteredApplicants = applicants.filter(applicant => {
    const matchesSearch = (applicant.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (applicant.email || '').toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || applicant.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
      case 'reviewed': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400'
      case 'accepted': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
      case 'rejected': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock size={16} />
      case 'reviewed': return <Eye size={16} />
      case 'accepted': return <CheckCircle size={16} />
      case 'rejected': return <XCircle size={16} />
      default: return <Clock size={16} />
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

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <span className="ml-3 text-text_secondary-light dark:text-text_secondary-dark">Loading applicants...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={onBack || (() => router.back())}
            className="p-2 hover:bg-background-light dark:hover:bg-background-dark rounded-lg transition-colors"
          >
            <ArrowLeft size={20} className="text-text_secondary-light dark:text-text_secondary-dark" />
          </button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-text_primary-light dark:text-text_primary-dark">
              Job Applicants
            </h1>
            <p className="text-text_secondary-light dark:text-text_secondary-dark mt-1">
              {jobTitle} at {company}
            </p>
          </div>
          <button
            onClick={loadJobApplicants}
            disabled={loading}
            className="px-4 py-2 bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {/* Job Info Card */}
        {jobDetails && (
          <div className="bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl border border-border-light/20 dark:border-border-dark/20 p-6 mb-6">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                  {jobDetails.title}
                </h2>
                <p className="text-text_secondary-light dark:text-text_secondary-dark mb-4">
                  {jobDetails.shortDescription}
                </p>
                <div className="flex items-center gap-6 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                  <span>📍 {jobDetails.location}</span>
                  <span>💼 {jobDetails.jobType}</span>
                  {jobDetails.salary && <span>💰 {jobDetails.salary}</span>}
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-primary">{applicants.length}</div>
                <div className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Total Applicants</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text_secondary-light dark:text-text_secondary-dark" size={20} />
          <input
            type="text"
            placeholder="Search applicants..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-border-light dark:border-border-dark rounded-lg bg-background-light dark:bg-background-dark text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-text_secondary-light dark:text-text_secondary-dark" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-border-light dark:border-border-dark rounded-lg bg-background-light dark:bg-background-dark text-text_primary-light dark:text-text_primary-dark focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="reviewed">Reviewed</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Applicants List */}
      <div className="space-y-4">
        {filteredApplicants.length === 0 ? (
          <div className="text-center py-12">
            <Users size={48} className="text-text_secondary-light dark:text-text_secondary-dark mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
              No applicants found
            </h3>
            <p className="text-text_secondary-light dark:text-text_secondary-dark">
              {searchTerm || statusFilter !== 'all' 
                ? 'Try adjusting your search or filter criteria'
                : 'No one has applied for this job yet'
              }
            </p>
          </div>
        ) : (
          filteredApplicants.map((applicant) => (
            <div
              key={applicant.userId}
              className="bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 border border-border-light/50 dark:border-border-dark/50 rounded-2xl p-6 hover:shadow-xl hover:border-primary/20 transition-all duration-300"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  {/* Avatar */}
                  <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-bold text-lg">
                      {(applicant.name || 'U').charAt(0).toUpperCase()}
                    </span>
                  </div>

                  {/* Applicant Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark">
                        {applicant.name}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(applicant.status)}`}>
                        {getStatusIcon(applicant.status)}
                        {applicant.status.charAt(0).toUpperCase() + applicant.status.slice(1)}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-text_secondary-light dark:text-text_secondary-dark mb-3">
                      <div className="flex items-center gap-1">
                        <Mail size={14} />
                        {applicant.email}
                      </div>
                      {applicant.phone && (
                        <div className="flex items-center gap-1">
                          <Phone size={14} />
                          {applicant.phone}
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <Calendar size={14} />
                        Applied {formatDate(applicant.appliedAt)}
                      </div>
                    </div>

                    {applicant.experience && (
                      <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mb-3">
                        Experience: {applicant.experience}
                      </p>
                    )}

                    {applicant.coverLetter && (
                      <p className="text-sm text-text_primary-light dark:text-text_primary-dark line-clamp-2">
                        "{applicant.coverLetter}"
                      </p>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 ml-4">
                  <button
                    onClick={() => {
                      setSelectedApplicant(applicant)
                      setShowDetails(true)
                    }}
                    className="px-4 py-2 bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium flex items-center gap-2"
                  >
                    <Eye size={16} />
                    View Details
                  </button>
                  
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Applicant Details Modal */}
      {showDetails && selectedApplicant && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-gradient-to-br from-background-light to-surface-light dark:from-background-dark dark:to-surface-dark rounded-3xl max-w-3xl w-full max-h-[95vh] overflow-y-auto scrollbar-hide shadow-2xl border border-border-light/20 dark:border-border-dark/20">
            <div className="p-8">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-lg">
                      {(selectedApplicant.name || 'U').charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark">
                      Applicant Details
                    </h2>
                    <p className="text-text_secondary-light dark:text-text_secondary-dark">
                      Review application and make decisions
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowDetails(false)}
                  className="p-3 hover:bg-surface-light dark:hover:bg-surface-dark rounded-xl transition-all duration-200 hover:scale-105"
                >
                  <XCircle size={20} className="text-text_secondary-light dark:text-text_secondary-dark" />
                </button>
              </div>

              <div className="space-y-8">
                {/* Basic Info Card */}
                <div className="bg-gradient-to-br from-surface-light/50 to-surface-light/30 dark:from-surface-dark/50 dark:to-surface-dark/30 rounded-2xl p-6 border border-border-light/20 dark:border-border-dark/20">
                  <div className="flex items-start gap-6">
                    <div className="w-20 h-20 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center shadow-lg">
                      <span className="text-white font-bold text-2xl">
                        {(selectedApplicant.name || 'U').charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">
                        {selectedApplicant.name || 'Unknown Applicant'}
                      </h3>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-text_secondary-light dark:text-text_secondary-dark">
                          <Mail size={16} />
                          <span>{selectedApplicant.email || 'No email provided'}</span>
                        </div>
                        {selectedApplicant.phone && (
                          <div className="flex items-center gap-2 text-text_secondary-light dark:text-text_secondary-dark">
                            <Phone size={16} />
                            <span>{selectedApplicant.phone}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Status and Experience Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-gradient-to-br from-surface-light/30 to-surface-light/10 dark:from-surface-dark/30 dark:to-surface-dark/10 rounded-xl p-4 border border-border-light/20 dark:border-border-dark/20">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        {getStatusIcon(selectedApplicant.status)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-text_secondary-light dark:text-text_secondary-dark">Status</p>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1 w-fit ${getStatusColor(selectedApplicant.status)}`}>
                          {selectedApplicant.status.charAt(0).toUpperCase() + selectedApplicant.status.slice(1)}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-gradient-to-br from-surface-light/30 to-surface-light/10 dark:from-surface-dark/30 dark:to-surface-dark/10 rounded-xl p-4 border border-border-light/20 dark:border-border-dark/20">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 bg-accent/10 rounded-lg">
                        <Calendar size={16} className="text-accent" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-text_secondary-light dark:text-text_secondary-dark">Applied Date</p>
                        <p className="text-text_primary-light dark:text-text_primary-dark font-medium">
                          {formatDate(selectedApplicant.appliedAt)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {selectedApplicant.experience && (
                    <div className="bg-gradient-to-br from-surface-light/30 to-surface-light/10 dark:from-surface-dark/30 dark:to-surface-dark/10 rounded-xl p-4 border border-border-light/20 dark:border-border-dark/20">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-green-500/10 rounded-lg">
                          <FileText size={16} className="text-green-500" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-text_secondary-light dark:text-text_secondary-dark">Experience</p>
                          <p className="text-text_primary-light dark:text-text_primary-dark font-medium">
                            {selectedApplicant.experience}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Cover Letter */}
                {selectedApplicant.coverLetter && (
                  <div className="bg-gradient-to-br from-surface-light/30 to-surface-light/10 dark:from-surface-dark/30 dark:to-surface-dark/10 rounded-2xl p-6 border border-border-light/20 dark:border-border-dark/20">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 bg-blue-500/10 rounded-lg">
                        <FileText size={16} className="text-blue-500" />
                      </div>
                      <h4 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark">
                        Cover Letter
                      </h4>
                    </div>
                    <div className="bg-background-light dark:bg-background-dark rounded-xl p-4 border border-border-light/20 dark:border-border-dark/20">
                      <p className="text-text_primary-light dark:text-text_primary-dark whitespace-pre-wrap leading-relaxed">
                        {selectedApplicant.coverLetter}
                      </p>
                    </div>
                  </div>
                )}

                {/* Resume Download */}
                {selectedApplicant.resume && (
                  <div className="bg-gradient-to-br from-surface-light/30 to-surface-light/10 dark:from-surface-dark/30 dark:to-surface-dark/10 rounded-2xl p-6 border border-border-light/20 dark:border-border-dark/20">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 bg-green-500/10 rounded-lg">
                        <Download size={16} className="text-green-500" />
                      </div>
                      <h4 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark">
                        Resume
                      </h4>
                    </div>
                    <a
                      href={selectedApplicant.resume}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-primary to-primary/90 text-black rounded-xl hover:from-primary/90 hover:to-primary/80 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:scale-105"
                    >
                      <Download size={18} />
                      Download Resume
                    </a>
                  </div>
                )}

                {/* Interview Rounds Progress - Always show if rounds are defined */}
                {jobDetails && jobDetails.interviewRounds > 0 && jobDetails.roundDetails && jobDetails.roundDetails.length > 0 ? (
                  <div className="bg-gradient-to-br from-surface-light/30 to-surface-light/10 dark:from-surface-dark/30 dark:to-surface-dark/10 rounded-2xl p-6 border border-border-light/20 dark:border-border-dark/20">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <CalendarIcon size={20} className="text-primary" />
                      </div>
                      <h4 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark">
                        Interview Rounds Progress ({jobDetails.interviewRounds} {jobDetails.interviewRounds === 1 ? 'Round' : 'Rounds'})
                      </h4>
                    </div>
                    
                    <div className="space-y-4">
                      {jobDetails.roundDetails.map((round: any, index: number) => {
                        const roundStatus = selectedApplicant.roundStatuses?.find(r => r.roundNumber === round.roundNumber)
                        const status = roundStatus?.status || 'pending'
                        const isCompleted = status === 'completed'
                        const isShortlisted = status === 'shortlisted'
                        const isRejected = status === 'rejected'
                        const isPending = status === 'pending'
                        
                        return (
                          <div key={round.roundNumber} className="border border-border-light/50 dark:border-border-dark/50 rounded-xl p-5 bg-background-light/30 dark:bg-background-dark/30">
                            <div className="flex items-start justify-between mb-4">
                              <div className="flex items-center gap-4 flex-1">
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-base ${
                                  isCompleted ? 'bg-green-500 text-white' :
                                  isShortlisted ? 'bg-blue-500 text-white' :
                                  isRejected ? 'bg-red-500 text-white' :
                                  'bg-gray-300 dark:bg-gray-600 text-gray-600 dark:text-gray-400'
                                }`}>
                                  {isCompleted ? '✓' : isRejected ? '✕' : round.roundNumber}
                                </div>
                                <div className="flex-1">
                                  <h5 className="font-semibold text-lg text-text_primary-light dark:text-text_primary-dark mb-1">
                                    {round.roundName || `Round ${round.roundNumber}`}
                                  </h5>
                                  {round.description && (
                                    <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mb-2">
                                      {round.description}
                                    </p>
                                  )}
                                  <div className="flex flex-wrap gap-3 mt-2">
                                    {/* Only show scheduled date if round is not completed */}
                                    {roundStatus?.scheduledDate && !isCompleted && (
                                      <div className="flex items-center gap-1 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                                        <CalendarIcon size={14} />
                                        <span>Scheduled: {formatDate(roundStatus.scheduledDate)}</span>
                                      </div>
                                    )}
                                    {roundStatus?.completedDate && (
                                      <div className="flex items-center gap-1 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                                        <CheckCircle size={14} />
                                        <span>Completed: {formatDate(roundStatus.completedDate)}</span>
                                      </div>
                                    )}
                                    {!roundStatus && (
                                      <div className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                                        Not yet started
                                      </div>
                                    )}
                                  </div>
                                  {roundStatus?.notes && (
                                    <div className="mt-3 p-3 bg-background-light dark:bg-background-dark rounded-lg border border-border-light/20 dark:border-border-dark/20">
                                      <p className="text-sm text-text_primary-light dark:text-text_primary-dark">
                                        <strong className="text-text_secondary-light dark:text-text_secondary-dark">Notes:</strong> {roundStatus.notes}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              </div>
                              <span className={`px-4 py-2 rounded-full text-xs font-semibold ${
                                isCompleted ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' :
                                isShortlisted ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400' :
                                isRejected ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400' :
                                'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
                              }`}>
                                {status.charAt(0).toUpperCase() + status.slice(1)}
                              </span>
                            </div>
                            
                            {selectedRound === round.roundNumber ? (
                              <div className="mt-4 p-4 bg-background-light dark:bg-background-dark rounded-lg border border-border-light/50 dark:border-border-dark/50 space-y-3">
                                <div>
                                  <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                                    Schedule Date & Time
                                  </label>
                                  <div className="relative">
                                    <div className="flex items-center gap-2">
                                      <div className="flex-1 relative">
                                        <input
                                          type="date"
                                          id={`date-input-${round.roundNumber}`}
                                          value={scheduledDate ? (scheduledDate.includes('T') ? scheduledDate.split('T')[0] : scheduledDate.substring(0, 10)) : ''}
                                          onChange={(e) => {
                                            const date = e.target.value
                                            const currentTime = scheduledDate && scheduledDate.includes('T') 
                                              ? scheduledDate.split('T')[1].substring(0, 5) 
                                              : '09:00'
                                            setScheduledDate(date ? `${date}T${currentTime}` : '')
                                          }}
                                          min={new Date().toISOString().split('T')[0]}
                                          className="w-full px-4 py-2 pr-12 border border-border-light dark:border-border-dark rounded-lg bg-background-light dark:bg-background-dark text-text_primary-light dark:text-text_primary-dark focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                        />
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const input = document.getElementById(`date-input-${round.roundNumber}`) as HTMLInputElement
                                            if (input) {
                                              if (typeof input.showPicker === 'function') {
                                                input.showPicker()
                                              } else {
                                                input.click()
                                              }
                                            }
                                          }}
                                          className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1.5 text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark transition-colors"
                                          tabIndex={-1}
                                        >
                                          <Calendar size={18} />
                                        </button>
                                      </div>
                                      <div className="flex-1 relative">
                                        <input
                                          type="time"
                                          id={`time-input-${round.roundNumber}`}
                                          value={scheduledDate && scheduledDate.includes('T') 
                                            ? scheduledDate.split('T')[1].substring(0, 5) 
                                            : ''}
                                          onChange={(e) => {
                                            const time = e.target.value
                                            const currentDate = scheduledDate && scheduledDate.includes('T') 
                                              ? scheduledDate.split('T')[0] 
                                              : new Date().toISOString().split('T')[0]
                                            setScheduledDate(time ? `${currentDate}T${time}` : currentDate)
                                          }}
                                          className="w-full px-4 py-2 pr-12 border border-border-light dark:border-border-dark rounded-lg bg-background-light dark:bg-background-dark text-text_primary-light dark:text-text_primary-dark focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                        />
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const input = document.getElementById(`time-input-${round.roundNumber}`) as HTMLInputElement
                                            if (input) {
                                              if (typeof input.showPicker === 'function') {
                                                input.showPicker()
                                              } else {
                                                input.click()
                                              }
                                            }
                                          }}
                                          className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1.5 text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark transition-colors"
                                          tabIndex={-1}
                                        >
                                          <Clock size={18} />
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div>
                                  <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                                    Notes (Optional)
                                  </label>
                                  <textarea
                                    value={roundNotes}
                                    onChange={(e) => setRoundNotes(e.target.value)}
                                    rows={3}
                                    className="w-full px-4 py-2 border border-border-light dark:border-border-dark rounded-lg bg-background-light dark:bg-background-dark text-text_primary-light dark:text-text_primary-dark resize-none"
                                    placeholder="Add notes about this round..."
                                  />
                                </div>
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => handleRoundUpdate(selectedApplicant.userId, round.roundNumber, 'shortlisted', scheduledDate || undefined, roundNotes || undefined)}
                                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium"
                                  >
                                    Shortlist & Schedule
                                  </button>
                                  <button
                                    onClick={() => handleRoundUpdate(selectedApplicant.userId, round.roundNumber, 'completed', undefined, roundNotes || undefined)}
                                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm font-medium"
                                  >
                                    Mark Complete
                                  </button>
                                  <button
                                    onClick={() => handleRoundUpdate(selectedApplicant.userId, round.roundNumber, 'rejected', undefined, roundNotes || undefined)}
                                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium"
                                  >
                                    Reject
                                  </button>
                                  <button
                                    onClick={() => {
                                      setSelectedRound(null)
                                      setScheduledDate('')
                                      setRoundNotes('')
                                    }}
                                    className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors text-sm font-medium"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  setSelectedRound(round.roundNumber)
                                  setScheduledDate(roundStatus?.scheduledDate ? roundStatus.scheduledDate.substring(0, 16) : '')
                                  setRoundNotes(roundStatus?.notes || '')
                                }}
                                className="mt-3 px-4 py-2 bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
                              >
                                Update Round
                              </button>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ) : jobDetails && (
                  <div className="bg-gradient-to-br from-surface-light/30 to-surface-light/10 dark:from-surface-dark/30 dark:to-surface-dark/10 rounded-2xl p-6 border border-border-light/20 dark:border-border-dark/20">
                    <div className="text-center py-4 text-text_secondary-light dark:text-text_secondary-dark">
                      <CalendarIcon size={24} className="mx-auto mb-2 opacity-50" />
                      <p>No interview rounds defined for this job.</p>
                    </div>
                  </div>
                )}

                {/* Custom Questions Answers */}
                {selectedApplicant.customQuestionAnswers && Object.keys(selectedApplicant.customQuestionAnswers).length > 0 && (
                  <div className="bg-gradient-to-br from-surface-light/30 to-surface-light/10 dark:from-surface-dark/30 dark:to-surface-dark/10 rounded-2xl p-6 border border-border-light/20 dark:border-border-dark/20">
                    <h4 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-4">
                      Application Questions
                    </h4>
                    <div className="space-y-4">
                      {Object.entries(selectedApplicant.customQuestionAnswers).map(([questionId, answer]) => (
                        <div key={questionId} className="p-4 bg-background-light dark:bg-background-dark rounded-lg border border-border-light/20 dark:border-border-dark/20">
                          <p className="font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                            {jobDetails?.customQuestions?.find((q: any) => q.questionId === questionId)?.question || 'Question'}
                          </p>
                          <p className="text-text_secondary-light dark:text-text_secondary-dark">
                            {answer as string}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="bg-gradient-to-br from-surface-light/30 to-surface-light/10 dark:from-surface-dark/30 dark:to-surface-dark/10 rounded-2xl p-6 border border-border-light/20 dark:border-border-dark/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-1">
                        Application Actions
                      </h4>
                      <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                        Review and make a decision on this application
                      </p>
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setShowDetails(false)}
                        className="px-6 py-3 bg-gradient-to-r from-surface-light to-surface-light/80 dark:from-surface-dark dark:to-surface-dark/80 text-text_primary-light dark:text-text_primary-dark rounded-xl hover:from-surface-light/80 hover:to-surface-light/60 dark:hover:from-surface-dark/80 dark:hover:to-surface-dark/60 transition-all duration-200 font-medium border border-border-light dark:border-border-dark"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
