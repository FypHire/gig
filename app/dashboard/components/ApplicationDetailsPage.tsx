'use client'

import React from 'react'
import { ArrowLeft, MapPin, DollarSign, Briefcase, Calendar, CheckCircle, Clock, XCircle, AlertCircle, MessageSquare, FileText, Users } from 'lucide-react'

interface ApplicationStep {
  name: string
  completed: boolean
  date: Date | null
  scheduled?: boolean
  rejected?: boolean
  inProgress?: boolean
  feedback?: string
  interviewer?: string
  notes?: string
}

interface Application {
  id: string
  jobTitle: string
  company: string
  appliedDate: Date
  status: 'under_review' | 'interview_scheduled' | 'accepted' | 'rejected'
  currentStep: number
  totalSteps: number
  steps: ApplicationStep[]
  location: string
  salary: string
  type: string
  jobDescription?: string
  requirements?: string[]
  responsibilities?: string[]
  benefits?: string[]
  companyDescription?: string
}

interface ApplicationDetailsPageProps {
  application: Application
  onBack: () => void
}

export default function ApplicationDetailsPage({ application, onBack }: ApplicationDetailsPageProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
      case 'rejected': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
      case 'interview_scheduled': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
      default: return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'accepted': return '✅ Accepted'
      case 'rejected': return '❌ Rejected'
      case 'interview_scheduled': return '📅 Interview Scheduled'
      default: return '⏳ Under Review'
    }
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    })
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-text_secondary-light dark:text-text_secondary-dark hover:text-primary transition-colors mb-6"
      >
        <ArrowLeft size={20} />
        <span>Back to Applications</span>
      </button>

      {/* Header Section */}
      <div className="bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl p-6 mb-6">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">
              {application.jobTitle}
            </h1>
            <p className="text-xl text-accent font-semibold mb-4">{application.company}</p>
            
            <div className="flex flex-wrap gap-4 text-sm text-text_secondary-light dark:text-text_secondary-dark">
              <div className="flex items-center gap-2">
                <MapPin size={16} />
                <span>{application.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <DollarSign size={16} />
                <span>{application.salary}</span>
              </div>
              <div className="flex items-center gap-2">
                <Briefcase size={16} />
                <span>{application.type}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar size={16} />
                <span>Applied {formatDate(application.appliedDate)}</span>
              </div>
            </div>
          </div>

          <div className={`px-4 py-2 rounded-full text-sm font-bold ${getStatusColor(application.status)}`}>
            {getStatusText(application.status)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Progress & Timeline */}
        <div className="lg:col-span-2 space-y-6">
          {/* Progress Overview */}
          <div className="bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl p-6">
            <h2 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark mb-4">
              Application Progress
            </h2>
            
            {/* Progress Bar */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-text_primary-light dark:text-text_primary-dark">
                  Overall Progress
                </span>
                <span className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                  {Math.round((application.currentStep / application.totalSteps) * 100)}%
                </span>
              </div>
              <div className="w-full bg-border-light dark:bg-border-dark rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all duration-300 ${
                    application.status === 'accepted' ? 'bg-green-500' :
                    application.status === 'rejected' ? 'bg-red-500' :
                    'bg-primary'
                  }`}
                  style={{ width: `${(application.currentStep / application.totalSteps) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Timeline */}
            <div className="space-y-6">
              {application.steps.map((step, index) => (
                <div key={index} className="relative">
                  {/* Connector Line */}
                  {index < application.steps.length - 1 && (
                    <div className={`absolute left-6 top-12 w-0.5 h-full ${
                      step.completed ? 'bg-green-500' : 'bg-border-light dark:bg-border-dark'
                    }`}></div>
                  )}

                  <div className="flex gap-4">
                    {/* Step Icon */}
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 z-10 ${
                      step.completed && !step.rejected ? 'bg-green-500 text-white' :
                      step.rejected ? 'bg-red-500 text-white' :
                      step.inProgress ? 'bg-yellow-500 text-white animate-pulse' :
                      step.scheduled ? 'bg-blue-500 text-white' :
                      'bg-border-light dark:bg-border-dark text-text_secondary-light dark:text-text_secondary-dark'
                    }`}>
                      {step.completed && !step.rejected ? <CheckCircle size={24} /> :
                       step.rejected ? <XCircle size={24} /> :
                       step.inProgress ? <Clock size={24} /> :
                       step.scheduled ? <Calendar size={24} /> :
                       <AlertCircle size={24} />}
                    </div>

                    {/* Step Content */}
                    <div className="flex-1 pb-6">
                      <div className="bg-surface-light dark:bg-surface-dark rounded-lg p-4 border border-border-light dark:border-border-dark">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className={`font-semibold ${
                            step.completed || step.inProgress || step.scheduled ?
                            'text-text_primary-light dark:text-text_primary-dark' :
                            'text-text_secondary-light dark:text-text_secondary-dark'
                          }`}>
                            {step.name}
                          </h3>
                          {step.date && (
                            <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                              {step.scheduled ? `Scheduled: ${formatDate(step.date)}` : formatDate(step.date)}
                            </span>
                          )}
                        </div>

                        {/* Feedback */}
                        {step.feedback && (
                          <div className="mt-3 p-3 bg-background-light dark:bg-background-dark rounded-lg">
                            <div className="flex items-start gap-2">
                              <MessageSquare size={16} className="text-primary mt-0.5 flex-shrink-0" />
                              <div>
                                <p className="text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-1">
                                  Feedback
                                </p>
                                <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                                  {step.feedback}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Interviewer */}
                        {step.interviewer && (
                          <div className="mt-2 flex items-center gap-2 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                            <Users size={14} />
                            <span>Interviewer: {step.interviewer}</span>
                          </div>
                        )}

                        {/* Notes */}
                        {step.notes && (
                          <div className="mt-3 p-3 bg-primary/5 rounded-lg border border-primary/20">
                            <div className="flex items-start gap-2">
                              <FileText size={16} className="text-primary mt-0.5 flex-shrink-0" />
                              <div>
                                <p className="text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-1">
                                  Notes
                                </p>
                                <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                                  {step.notes}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Job Description */}
          {application.jobDescription && (
            <div className="bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl p-6">
              <h2 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark mb-4">
                Job Description
              </h2>
              <p className="text-text_secondary-light dark:text-text_secondary-dark leading-relaxed whitespace-pre-line">
                {application.jobDescription}
              </p>
            </div>
          )}

          {/* Responsibilities */}
          {application.responsibilities && application.responsibilities.length > 0 && (
            <div className="bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl p-6">
              <h2 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark mb-4">
                Key Responsibilities
              </h2>
              <ul className="space-y-2">
                {application.responsibilities.map((item, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="text-primary mt-1">•</span>
                    <span className="text-text_secondary-light dark:text-text_secondary-dark">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Requirements */}
          {application.requirements && application.requirements.length > 0 && (
            <div className="bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl p-6">
              <h2 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark mb-4">
                Requirements
              </h2>
              <ul className="space-y-2">
                {application.requirements.map((item, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle size={18} className="text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-text_secondary-light dark:text-text_secondary-dark">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right Column - Additional Info */}
        <div className="space-y-6">
          {/* Status Alert */}
          {application.status === 'interview_scheduled' && (
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <Calendar size={20} className="text-blue-600 dark:text-blue-400 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-blue-800 dark:text-blue-300 mb-1">
                    Upcoming Interview
                  </h3>
                  <p className="text-sm text-blue-700 dark:text-blue-400">
                    Your interview is scheduled. Make sure to prepare and arrive on time.
                  </p>
                </div>
              </div>
            </div>
          )}

          {application.status === 'accepted' && (
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <CheckCircle size={20} className="text-green-600 dark:text-green-400 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-green-800 dark:text-green-300 mb-1">
                    Congratulations! 🎉
                  </h3>
                  <p className="text-sm text-green-700 dark:text-green-400">
                    You've been selected for this position. The company will reach out with next steps.
                  </p>
                </div>
              </div>
            </div>
          )}

          {application.status === 'rejected' && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <XCircle size={20} className="text-red-600 dark:text-red-400 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-red-800 dark:text-red-300 mb-1">
                    Not Selected
                  </h3>
                  <p className="text-sm text-red-700 dark:text-red-400">
                    Don't be discouraged! Every application is a learning experience. Keep applying!
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Company Info */}
          {application.companyDescription && (
            <div className="bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl p-6">
              <h3 className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark mb-3">
                About {application.company}
              </h3>
              <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark leading-relaxed">
                {application.companyDescription}
              </p>
            </div>
          )}

          {/* Benefits */}
          {application.benefits && application.benefits.length > 0 && (
            <div className="bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl p-6">
              <h3 className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark mb-3">
                Benefits & Perks
              </h3>
              <ul className="space-y-2">
                {application.benefits.map((benefit, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm">
                    <span className="text-green-500 mt-0.5">✓</span>
                    <span className="text-text_secondary-light dark:text-text_secondary-dark">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Quick Stats */}
          <div className="bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl p-6">
            <h3 className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark mb-4">
              Application Stats
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Days Since Applied</span>
                <span className="font-semibold text-text_primary-light dark:text-text_primary-dark">
                  {Math.floor((new Date().getTime() - application.appliedDate.getTime()) / (1000 * 60 * 60 * 24))}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Steps Completed</span>
                <span className="font-semibold text-text_primary-light dark:text-text_primary-dark">
                  {application.currentStep} / {application.totalSteps}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Status</span>
                <span className={`text-sm font-semibold ${
                  application.status === 'accepted' ? 'text-green-500' :
                  application.status === 'rejected' ? 'text-red-500' :
                  application.status === 'interview_scheduled' ? 'text-blue-500' :
                  'text-yellow-500'
                }`}>
                  {getStatusText(application.status).replace(/[^\w\s]/gi, '')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
