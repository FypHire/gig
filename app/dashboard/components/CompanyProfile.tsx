'use client'

import React, { useState } from 'react'
import { Building, Globe, FileText, Briefcase, Users, TrendingUp, Edit3, Save, X } from 'lucide-react'

export default function CompanyProfile() {
  const [company, setCompany] = useState({
    companyName: '',
    website: '',
    description: '',
    logoUrl: ''
  })

  const [isEditing, setIsEditing] = useState(false)

  const handleSave = () => {
    // TODO: Save to API
    console.log('Saving company profile:', company)
    setIsEditing(false)
    alert('Company profile saved successfully!')
  }

  const handleEdit = () => {
    setIsEditing(true)
  }

  const handleCancel = () => {
    setIsEditing(false)
    // TODO: Reset to original values
  }

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6">
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary/10 rounded-xl">
              <Building size={28} className="text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-text_primary-light dark:text-text_primary-dark">Company Profile</h1>
              <p className="text-text_secondary-light dark:text-text_secondary-dark">Manage your company information and job postings</p>
            </div>
          </div>
          {!isEditing && (
            <button onClick={handleEdit} className="btn-primary flex items-center gap-2">
              <Edit3 size={16} />
              Edit Profile
            </button>
          )}
        </div>
      </div>

      {isEditing ? (
        <div className="space-y-8">
          {/* Company Information Form */}
          <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-6">
            <div className="flex items-center gap-2 mb-6">
              <FileText size={20} className="text-primary" />
              <h3 className="text-xl font-semibold text-text_primary-light dark:text-text_primary-dark">Company Information</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                  Company Name *
                </label>
                <input
                  type="text"
                  value={company.companyName}
                  onChange={(e) => setCompany({ ...company, companyName: e.target.value })}
                  className="input-field"
                  placeholder="Enter company name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                  Website
                </label>
                <input
                  type="url"
                  value={company.website}
                  onChange={(e) => setCompany({ ...company, website: e.target.value })}
                  className="input-field"
                  placeholder="https://yourcompany.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                  Logo URL
                </label>
                <input
                  type="url"
                  value={company.logoUrl}
                  onChange={(e) => setCompany({ ...company, logoUrl: e.target.value })}
                  className="input-field"
                  placeholder="https://example.com/logo.png"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                  Company Description
                </label>
                <textarea
                  value={company.description}
                  onChange={(e) => setCompany({ ...company, description: e.target.value })}
                  className="input-field"
                  rows={4}
                  placeholder="Tell us about your company..."
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-4">
            <button onClick={handleCancel} className="btn-secondary flex items-center gap-2">
              <X size={16} />
              Cancel
            </button>
            <button onClick={handleSave} className="btn-primary flex items-center gap-2">
              <Save size={16} />
              Save Changes
            </button>
          </div>
        </div>
        ) : (
          <div className="space-y-8">
            {/* Company Overview Card */}
            <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-8">
              <div className="flex items-start gap-6">
                <div className="w-24 h-24 bg-primary/10 rounded-2xl flex items-center justify-center border-2 border-primary/20">
                  {company.logoUrl ? (
                    <img 
                      src={company.logoUrl} 
                      alt="Company Logo" 
                      className="w-20 h-20 object-contain rounded-xl"
                    />
                  ) : (
                    <span className="text-primary font-bold text-3xl">
                      {company.companyName.charAt(0) || 'C'}
                    </span>
                  )}
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">
                    {company.companyName || 'Your Company Name'}
                  </h2>
                  {company.website && (
                    <div className="flex items-center gap-2 mb-4">
                      <Globe size={16} className="text-text_secondary-light dark:text-text_secondary-dark" />
                      <a 
                        href={company.website} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-primary hover:text-primary/80 text-sm font-medium"
                      >
                        {company.website}
                      </a>
                    </div>
                  )}
                  {company.description && (
                    <p className="text-text_secondary-light dark:text-text_secondary-dark leading-relaxed">
                      {company.description}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Briefcase size={20} className="text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark">Jobs Posted</h3>
                </div>
                <div className="text-3xl font-bold text-text_primary-light dark:text-text_primary-dark mb-1">0</div>
                <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Total job postings</p>
              </div>
              
              <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-accent/10 rounded-lg">
                    <Users size={20} className="text-accent" />
                  </div>
                  <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark">Applications</h3>
                </div>
                <div className="text-3xl font-bold text-text_primary-light dark:text-text_primary-dark mb-1">0</div>
                <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Total applications received</p>
              </div>
              
              <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <TrendingUp size={20} className="text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark">Active Jobs</h3>
                </div>
                <div className="text-3xl font-bold text-text_primary-light dark:text-text_primary-dark mb-1">0</div>
                <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Currently active postings</p>
              </div>
            </div>

            {/* Recent Jobs Section */}
            <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-6">
              <div className="flex items-center gap-2 mb-6">
                <Briefcase size={20} className="text-primary" />
                <h3 className="text-xl font-semibold text-text_primary-light dark:text-text_primary-dark">Recent Jobs</h3>
              </div>
              
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Briefcase size={32} className="text-primary" />
                </div>
                <h4 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">No jobs posted yet</h4>
                <p className="text-text_secondary-light dark:text-text_secondary-dark mb-6">Start building your talent pipeline by posting your first job.</p>
                <button className="btn-primary">
                  Post Your First Job
                </button>
              </div>
            </div>
          </div>
        )}
    </div>
  )
}
