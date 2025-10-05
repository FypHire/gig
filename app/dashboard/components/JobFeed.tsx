'use client'

import React, { useState } from 'react'
import JobCard from './JobCard'
import JobModal from './JobModal'

// Mock data for demonstration
const mockJobs = [
  {
    id: '1',
    title: 'Senior React Developer',
    company: 'TechCorp',
    type: 'Full-time',
    location: 'Remote',
    shortDescription: 'Looking for a passionate React developer to join our growing team. Must have 3+ years experience.',
    skillsRequired: ['React', 'TypeScript', 'Node.js'],
    salary: 120000,
    hashtags: ['#react', '#remote', '#senior'],
    createdAt: new Date('2024-01-15'),
    matchPercentage: 95
  },
  {
    id: '2',
    title: 'Frontend Intern',
    company: 'StartupXYZ',
    type: 'Internship',
    location: 'San Francisco, CA',
    shortDescription: 'Amazing opportunity for a frontend intern to work on cutting-edge projects.',
    skillsRequired: ['JavaScript', 'CSS', 'HTML'],
    salary: 50000,
    hashtags: ['#internship', '#frontend', '#startup'],
    createdAt: new Date('2024-01-14'),
    matchPercentage: 78
  },
  {
    id: '3',
    title: 'Full Stack Engineer',
    company: 'DevStudio',
    type: 'Contract',
    location: 'New York, NY',
    shortDescription: 'Join our team to build amazing web applications using modern technologies.',
    skillsRequired: ['React', 'Node.js', 'MongoDB', 'AWS'],
    salary: 100000,
    hashtags: ['#fullstack', '#contract', '#react'],
    createdAt: new Date('2024-01-13'),
    matchPercentage: 88
  }
]

export default function JobFeed() {
  const [selectedJob, setSelectedJob] = useState<any>(null)
  const [filter, setFilter] = useState('all')

  const filteredJobs = mockJobs.filter(job => {
    if (filter === 'all') return true
    if (filter === 'high-match') return job.matchPercentage >= 80
    if (filter === 'remote') return job.location.toLowerCase().includes('remote')
    return true
  })

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Job Feed</h2>
        
        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              filter === 'all' 
                ? 'bg-primary-600 text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All Jobs
          </button>
          <button
            onClick={() => setFilter('high-match')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              filter === 'high-match' 
                ? 'bg-primary-600 text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            High Match
          </button>
          <button
            onClick={() => setFilter('remote')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              filter === 'remote' 
                ? 'bg-primary-600 text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Remote
          </button>
        </div>
      </div>

      {/* Job Feed */}
      <div className="space-y-4">
        {filteredJobs.map((job) => (
          <JobCard
            key={job.id}
            job={job}
            onClick={() => setSelectedJob(job)}
          />
        ))}
      </div>

      {/* Job Modal */}
      {selectedJob && (
        <JobModal
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
        />
      )}
    </div>
  )
}
