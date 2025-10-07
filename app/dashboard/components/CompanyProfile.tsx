'use client'

import React, { useState } from 'react'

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
    <div className="max-w-4xl mx-auto">
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Company Profile</h2>
          {!isEditing && (
            <button onClick={handleEdit} className="btn-primary">
              Edit Profile
            </button>
          )}
        </div>

        {isEditing ? (
          <div className="space-y-6">
            {/* Company Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Company Information</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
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
                  <label className="block text-sm font-medium text-gray-700 mb-2">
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
                  <label className="block text-sm font-medium text-gray-700 mb-2">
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

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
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
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-4">
              <button onClick={handleCancel} className="btn-secondary">
                Cancel
              </button>
              <button onClick={handleSave} className="btn-primary">
                Save Changes
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Company Display */}
            <div className="flex items-start gap-6">
              <div className="w-20 h-20 bg-primary-100 rounded-lg flex items-center justify-center">
                {company.logoUrl ? (
                  <img 
                    src={company.logoUrl} 
                    alt="Company Logo" 
                    className="w-16 h-16 object-contain"
                  />
                ) : (
                  <span className="text-primary-600 font-bold text-2xl">
                    {company.companyName.charAt(0) || 'C'}
                  </span>
                )}
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {company.companyName || 'Your Company Name'}
                </h3>
                {company.website && (
                  <a 
                    href={company.website} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-primary-600 hover:text-primary-800 text-sm"
                  >
                    {company.website}
                  </a>
                )}
              </div>
            </div>

            {company.description && (
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">About</h4>
                <p className="text-gray-700 leading-relaxed">{company.description}</p>
              </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-gray-900">0</div>
                <div className="text-sm text-gray-600">Jobs Posted</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-gray-900">0</div>
                <div className="text-sm text-gray-600">Applications</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-gray-900">0</div>
                <div className="text-sm text-gray-600">Active Jobs</div>
              </div>
            </div>

            {/* Recent Jobs */}
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Recent Jobs</h4>
              <div className="text-center py-8 text-gray-500">
                <div className="text-4xl mb-2">📋</div>
                <p>No jobs posted yet</p>
                <p className="text-sm">Start by posting your first job!</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
