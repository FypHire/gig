'use client'

import React, { useState, useEffect } from 'react'
import { CheckCircle, XCircle, Eye, Building, User, Mail, Globe, FileText, Clock, Shield } from 'lucide-react'
import { ProfessionalDetails } from '../../types/user'

// Mock data for pending verifications
const mockPendingVerifications = [
  {
    _id: 'verification-1',
    userId: 'user123',
    userEmail: 'john@techstartup.com',
    userName: 'John Smith',
    professionalDetails: {
      companyName: 'TechStartup Inc',
      companyWebsite: 'https://techstartup.com',
      designation: 'CTO',
      companyEmail: 'john@techstartup.com',
      proofLink: 'https://linkedin.com/company/techstartup',
      status: 'pending' as const,
      submittedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    }
  },
  {
    _id: 'verification-2',
    userId: 'user456',
    userEmail: 'sarah@designstudio.com',
    userName: 'Sarah Johnson',
    professionalDetails: {
      companyName: 'Creative Design Studio',
      companyWebsite: 'https://creativedesign.com',
      designation: 'HR Manager',
      companyEmail: 'sarah@creativedesign.com',
      proofLink: 'https://linkedin.com/company/creative-design-studio',
      status: 'pending' as const,
      submittedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    }
  },
  {
    _id: 'verification-3',
    userId: 'user789',
    userEmail: 'mike@consulting.com',
    userName: 'Mike Chen',
    professionalDetails: {
      companyName: 'Business Consulting LLC',
      designation: 'Founder',
      companyEmail: 'mike@consulting.com',
      proofLink: 'https://businessconsulting.com/about',
      status: 'pending' as const,
      submittedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString()
    }
  }
]

export default function AdminPanel() {
  const [pendingVerifications, setPendingVerifications] = useState(mockPendingVerifications)
  const [selectedVerification, setSelectedVerification] = useState<any>(null)
  const [isProcessing, setIsProcessing] = useState(false)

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
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Update the verification status
      setPendingVerifications(prev => 
        prev.filter(v => v._id !== verificationId)
      )
      
      // TODO: Send email notification to user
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
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Update the verification status
      setPendingVerifications(prev => 
        prev.filter(v => v._id !== verificationId)
      )
      
      // TODO: Send email notification to user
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
              Manage professional account verifications
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl p-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-warning/10 rounded-lg">
              <Clock className="text-warning" size={24} />
            </div>
            <div>
              <p className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark">
                {pendingVerifications.length}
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
                12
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
                3
              </p>
              <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                Rejected This Week
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Verifications List */}
        <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light/50 dark:border-border-dark/50 overflow-hidden">
          <div className="p-6 border-b border-border-light dark:border-border-dark">
            <h2 className="text-xl font-semibold text-text_primary-light dark:text-text_primary-dark">
              Pending Verifications
            </h2>
            <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mt-1">
              {pendingVerifications.length} requests waiting for review
            </p>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {pendingVerifications.length === 0 ? (
              <div className="p-8 text-center">
                <CheckCircle className="text-success mx-auto mb-4" size={48} />
                <h3 className="text-lg font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                  All caught up!
                </h3>
                <p className="text-text_secondary-light dark:text-text_secondary-dark">
                  No pending verification requests.
                </p>
              </div>
            ) : (
              pendingVerifications.map((verification) => (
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
                          {verification.userName}
                        </h3>
                        <span className="px-2 py-1 bg-warning/10 text-warning text-xs rounded-full">
                          Pending
                        </span>
                      </div>
                      <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mb-2">
                        {verification.professionalDetails.designation} at {verification.professionalDetails.companyName}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-text_secondary-light dark:text-text_secondary-dark">
                        <span>Submitted {getTimeAgo(verification.professionalDetails.submittedAt!)}</span>
                        <span>{verification.userEmail}</span>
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
                      <span className="text-sm text-text_primary-light dark:text-text_primary-dark">{selectedVerification.userName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail size={16} className="text-text_secondary-light dark:text-text_secondary-dark" />
                      <span className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Email:</span>
                      <span className="text-sm text-text_primary-light dark:text-text_primary-dark">{selectedVerification.userEmail}</span>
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

                {/* Action Buttons */}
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
    </div>
  )
}
