'use client'

import React, { useState } from 'react'
import { Edit3, MapPin, Calendar, Link2, ExternalLink, Play, Pause, Code, Star } from 'lucide-react'
import SocialPost from './SocialPost'
import JobCard from './JobCard'
import EditProfileModal from './EditProfileModal'

// Utility function to format time ago
const timeAgo = (date: Date) => {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000)
  let interval = Math.floor(seconds / 31536000)
  if (interval > 1) return interval + " years ago"
  interval = Math.floor(seconds / 2592000)
  if (interval > 1) return interval + " months ago"
  interval = Math.floor(seconds / 86400)
  if (interval > 1) return interval + " days ago"
  interval = Math.floor(seconds / 3600)
  if (interval > 1) return interval + " hours ago"
  interval = Math.floor(seconds / 60)
  if (interval > 1) return interval + " minutes ago"
  return Math.floor(seconds) + " seconds ago"
}

export default function UserProfile() {
  const [activeTab, setActiveTab] = useState('posts')
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isVideoPlaying, setIsVideoPlaying] = useState(false)

  const [profile, setProfile] = useState({
    name: 'Alex Rivera',
    username: 'alexrivera',
    email: 'alex.rivera@example.com',
    bio: 'Full-stack developer passionate about creating amazing user experiences. Building the future, one line of code at a time 🚀',
    location: 'San Francisco, CA',
    website: 'https://alexrivera.dev',
    joinedDate: new Date('2023-01-15'),
    profilePicture: '',
    bannerImage: '',
    bioVideoUrl: '',
    skills: ['React', 'TypeScript', 'Node.js', 'Python', 'AWS', 'Docker'],
    experience: [
      {
        title: 'Senior Frontend Developer',
        company: 'TechCorp',
        duration: '2022 - Present',
        description: 'Leading frontend development for enterprise applications'
      }
    ],
    education: [
      {
        degree: 'Computer Science',
        school: 'Stanford University',
        year: '2020'
      }
    ],
    openSourceContributions: [
      {
        name: 'React Router',
        description: 'Added TypeScript support for new routing features',
        stars: 245,
        url: 'https://github.com/remix-run/react-router'
      },
      {
        name: 'Next.js',
        description: 'Performance optimizations for SSR',
        stars: 89,
        url: 'https://github.com/vercel/next.js'
      }
    ],
    stats: {
      following: 234,
      followers: 1205,
      posts: 89,
      likes: 2341
    }
  })

  // Mock user activity data
  const userPosts = [
    {
      id: 'user-post-1',
      author: profile.name,
      username: profile.username,
      content: 'Just shipped a new feature using React 18 concurrent features! The performance improvements are incredible 🚀 #React #WebDev',
      postType: 'post' as const,
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      likes: 45,
      comments: 12,
    },
    {
      id: 'user-post-2',
      author: profile.name,
      username: profile.username,
      content: 'Looking for a Senior React Developer to join our amazing team! Remote-friendly, competitive salary, and great benefits. DM me for details! 💼',
      postType: 'job' as const,
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      likes: 23,
      comments: 8,
    }
  ]

  const userLikedPosts = [
    {
      id: 'liked-1',
      author: 'Sarah Chen',
      username: 'sarahchen',
      content: 'The future of web development is here with WebAssembly and modern frameworks!',
      postType: 'post' as const,
      createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
      likes: 156,
      comments: 34,
    }
  ]

  // Mock applications data
  const userApplications = [
    {
      id: 'app-1',
      jobTitle: 'Senior Frontend Developer',
      company: 'TechCorp',
      appliedDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      status: 'interview_scheduled' as const,
      currentStep: 2,
      totalSteps: 4,
      steps: [
        { name: 'Application Submitted', completed: true, date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
        { name: 'Application Reviewed', completed: true, date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
        { name: 'Technical Interview', completed: false, date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), scheduled: true },
        { name: 'Final Decision', completed: false, date: null }
      ],
      location: 'San Francisco, CA',
      salary: '$120,000 - $150,000',
      type: 'Full-time'
    },
    {
      id: 'app-2',
      jobTitle: 'React Developer',
      company: 'StartupXYZ',
      appliedDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      status: 'accepted' as const,
      currentStep: 4,
      totalSteps: 4,
      steps: [
        { name: 'Application Submitted', completed: true, date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) },
        { name: 'Phone Screening', completed: true, date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000) },
        { name: 'Technical Interview', completed: true, date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000) },
        { name: 'Offer Extended', completed: true, date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) }
      ],
      location: 'Remote',
      salary: '$90,000 - $110,000',
      type: 'Full-time'
    },
    {
      id: 'app-3',
      jobTitle: 'Full Stack Engineer',
      company: 'CloudTech',
      appliedDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
      status: 'rejected' as const,
      currentStep: 2,
      totalSteps: 4,
      steps: [
        { name: 'Application Submitted', completed: true, date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000) },
        { name: 'Application Reviewed', completed: true, date: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000) },
        { name: 'Not Selected', completed: true, date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), rejected: true },
        { name: 'Final Decision', completed: false, date: null }
      ],
      location: 'Austin, TX',
      salary: '$100,000 - $130,000',
      type: 'Full-time'
    },
    {
      id: 'app-4',
      jobTitle: 'Frontend Developer Intern',
      company: 'DesignLab',
      appliedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      status: 'under_review' as const,
      currentStep: 1,
      totalSteps: 3,
      steps: [
        { name: 'Application Submitted', completed: true, date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
        { name: 'Under Review', completed: false, date: null, inProgress: true },
        { name: 'Interview Process', completed: false, date: null }
      ],
      location: 'New York, NY',
      salary: '$25/hour',
      type: 'Internship'
    }
  ]

  const toggleVideo = () => {
    setIsVideoPlaying(!isVideoPlaying)
  }

  const handleSaveProfile = (updatedProfile: any) => {
    setProfile(updatedProfile)
    // Here you would typically save to your backend
    console.log('Saving profile:', updatedProfile)
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'posts':
        return (
          <div className="space-y-0">
            {userPosts.map((post) => (
              <SocialPost key={post.id} post={post} />
            ))}
          </div>
        )
      case 'applications':
        return (
          <div className="p-4 space-y-4">
            {userApplications.map((application) => (
              <div key={application.id} className="border border-border-light/50 dark:border-border-dark/50 rounded-lg p-4 bg-background-light/50 dark:bg-background-dark/50">
                {/* Application Header */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
                  <div>
                    <h3 className="font-bold text-text_primary-light dark:text-text_primary-dark text-lg">
                      {application.jobTitle}
                    </h3>
                    <p className="text-text_secondary-light dark:text-text_secondary-dark">
                      {application.company} • {application.location} • {application.type}
                    </p>
                    <p className="text-sm text-accent font-medium">{application.salary}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className={`px-3 py-1 rounded-full text-xs font-bold ${application.status === 'accepted' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                      application.status === 'rejected' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' :
                        application.status === 'interview_scheduled' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                          'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                      }`}>
                      {application.status === 'accepted' ? '✅ Accepted' :
                        application.status === 'rejected' ? '❌ Rejected' :
                          application.status === 'interview_scheduled' ? '📅 Interview Scheduled' :
                            '⏳ Under Review'}
                    </div>
                    <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                      Applied {timeAgo(application.appliedDate)}
                    </span>
                  </div>
                </div>

                {/* Progress Steps */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-text_primary-light dark:text-text_primary-dark">
                      Progress
                    </span>
                    <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                      Step {application.currentStep} of {application.totalSteps}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-border-light dark:bg-border-dark rounded-full h-2 mb-3">
                    <div
                      className={`h-2 rounded-full transition-all duration-300 ${application.status === 'accepted' ? 'bg-green-500' :
                        application.status === 'rejected' ? 'bg-red-500' :
                          'bg-primary'
                        }`}
                      style={{ width: `${(application.currentStep / application.totalSteps) * 100}%` }}
                    ></div>
                  </div>

                  {/* Steps Timeline */}
                  <div className="space-y-2">
                    {application.steps.map((step, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div className={`w-4 h-4 rounded-full flex items-center justify-center text-xs ${step.completed ?
                          step.rejected ? 'bg-red-500 text-white' : 'bg-green-500 text-white' :
                          step.inProgress ? 'bg-yellow-500 text-white animate-pulse' :
                            step.scheduled ? 'bg-blue-500 text-white' :
                              'bg-border-light dark:bg-border-dark'
                          }`}>
                          {step.completed ? (step.rejected ? '✕' : '✓') :
                            step.inProgress ? '⋯' :
                              step.scheduled ? '📅' : index + 1}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className={`text-sm ${step.completed || step.inProgress || step.scheduled ?
                              'text-text_primary-light dark:text-text_primary-dark font-medium' :
                              'text-text_secondary-light dark:text-text_secondary-dark'
                              }`}>
                              {step.name}
                            </span>
                            {step.date && (
                              <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                                {step.scheduled ? `Scheduled: ${step.date.toLocaleDateString()}` :
                                  step.date.toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Next Action */}
                {application.status === 'interview_scheduled' && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                    <div className="flex items-center gap-2">
                      <span className="text-blue-600 dark:text-blue-400">📅</span>
                      <span className="text-sm font-medium text-blue-800 dark:text-blue-300">
                        Upcoming Interview
                      </span>
                    </div>
                    <p className="text-sm text-blue-700 dark:text-blue-400 mt-1">
                      Technical Interview scheduled for {application.steps.find(s => s.scheduled)?.date?.toLocaleDateString()}
                    </p>
                  </div>
                )}

                {application.status === 'accepted' && (
                  <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3">
                    <div className="flex items-center gap-2">
                      <span className="text-green-600 dark:text-green-400">🎉</span>
                      <span className="text-sm font-medium text-green-800 dark:text-green-300">
                        Congratulations! Offer Extended
                      </span>
                    </div>
                  </div>
                )}

                {application.status === 'rejected' && (
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                    <div className="flex items-center gap-2">
                      <span className="text-red-600 dark:text-red-400">💔</span>
                      <span className="text-sm font-medium text-red-800 dark:text-red-300">
                        Application Not Selected
                      </span>
                    </div>
                    <p className="text-sm text-red-700 dark:text-red-400 mt-1">
                      Keep applying! Every rejection brings you closer to the right opportunity.
                    </p>
                  </div>
                )}
              </div>
            ))}

            {userApplications.length === 0 && (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📋</div>
                <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                  No Applications Yet
                </h3>
                <p className="text-text_secondary-light dark:text-text_secondary-dark">
                  Start applying to jobs to track your application progress here.
                </p>
              </div>
            )}
          </div>
        )
      case 'likes':
        return (
          <div className="space-y-0">
            {userLikedPosts.map((post) => (
              <SocialPost key={post.id} post={post} />
            ))}
          </div>
        )
      case 'portfolio':
        return (
          <div className="p-4 space-y-6">
            {/* Experience */}
            <div>
              <h3 className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark mb-4">Experience</h3>
              {profile.experience.map((exp, index) => (
                <div key={index} className="border-b border-border-light/50 dark:border-border-dark/50 pb-4 mb-4 last:border-b-0">
                  <h4 className="font-semibold text-text_primary-light dark:text-text_primary-dark">{exp.title}</h4>
                  <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">{exp.company} • {exp.duration}</p>
                  <p className="text-sm text-text_primary-light dark:text-text_primary-dark mt-1">{exp.description}</p>
                </div>
              ))}
            </div>

            {/* Education */}
            <div>
              <h3 className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark mb-4">Education</h3>
              {profile.education.map((edu, index) => (
                <div key={index} className="border-b border-border-light/50 dark:border-border-dark/50 pb-4 mb-4 last:border-b-0">
                  <h4 className="font-semibold text-text_primary-light dark:text-text_primary-dark">{edu.degree}</h4>
                  <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">{edu.school} • {edu.year}</p>
                </div>
              ))}
            </div>

            {/* Open Source Contributions */}
            <div>
              <h3 className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark mb-4 flex items-center gap-2">
                <Code size={20} />
                Open Source Contributions
              </h3>
              {profile.openSourceContributions.map((contrib, index) => (
                <div key={index} className="border border-border-light/50 dark:border-border-dark/50 rounded-lg p-4 mb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold text-text_primary-light dark:text-text_primary-dark flex items-center gap-2">
                        <Code size={16} />
                        {contrib.name}
                      </h4>
                      <p className="text-sm text-text_primary-light dark:text-text_primary-dark mt-1">{contrib.description}</p>
                      <div className="flex items-center gap-4 mt-2">
                        <span className="flex items-center gap-1 text-xs text-text_secondary-light dark:text-text_secondary-dark">
                          <Star size={12} />
                          {contrib.stars}
                        </span>
                        <a
                          href={contrib.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-xs text-primary hover:underline"
                        >
                          <ExternalLink size={12} />
                          View on GitHub
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Profile Banner */}
      <div className="relative">
        {/* Banner Image */}
        <div className="h-48 md:h-64 bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20 rounded-t-xl overflow-hidden">
          {profile.bannerImage ? (
            <img src={profile.bannerImage} alt="Banner" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center">
              <div className="text-6xl opacity-50">🌊</div>
            </div>
          )}
        </div>

        {/* Bio Video Overlay */}
        {profile.bioVideoUrl && (
          <div className="absolute top-4 right-4">
            <button
              onClick={toggleVideo}
              className="w-12 h-12 bg-black/70 rounded-full flex items-center justify-center text-white hover:bg-black/80 transition-colors"
            >
              {isVideoPlaying ? <Pause size={20} /> : <Play size={20} />}
            </button>
          </div>
        )}

        {/* Profile Info Overlay */}
        <div className="absolute -bottom-16 left-4 md:left-6">
          <div className="w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-surface-light dark:border-surface-dark overflow-hidden bg-gradient-to-br from-primary to-accent">
            {profile.profilePicture ? (
              <img src={profile.profilePicture} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white text-2xl md:text-3xl font-bold">
                {profile.name[0]}
              </div>
            )}
          </div>
        </div>

        {/* Edit Button */}
        <div className="absolute top-4 left-4">
          <button
            onClick={() => setIsEditModalOpen(true)}
            className="px-3 py-1.5 bg-surface-light/90 dark:bg-surface-dark/90 backdrop-blur-sm text-text_primary-light dark:text-text_primary-dark rounded-full text-sm font-medium hover:bg-surface-light dark:hover:bg-surface-dark transition-colors flex items-center gap-1"
          >
            <Edit3 size={14} />
            Edit Profile
          </button>
        </div>
      </div>

      {/* Profile Content */}
      <div className="bg-surface-light dark:bg-surface-dark rounded-b-xl border-x border-b border-border-light/50 dark:border-border-dark/50">
        {/* Profile Header */}
        <div className="pt-20 pb-4 px-4 md:px-6 border-b border-border-light/50 dark:border-border-dark/50">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div className="flex-1">
              <h1 className="text-xl md:text-2xl font-bold text-text_primary-light dark:text-text_primary-dark">
                {profile.name}
              </h1>
              <p className="text-text_secondary-light dark:text-text_secondary-dark">
                @{profile.username}
              </p>

              <p className="text-text_primary-light dark:text-text_primary-dark mt-3 leading-relaxed">
                {profile.bio}
              </p>

              <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                <div className="flex items-center gap-1">
                  <MapPin size={14} />
                  {profile.location}
                </div>
                <div className="flex items-center gap-1">
                  <Link2 size={14} />
                  <a href={profile.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                    {profile.website?.replace('https://', '')}
                  </a>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar size={14} />
                  Joined {profile.joinedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </div>
              </div>

              <div className="flex gap-4 mt-3 text-sm">
                <span className="text-text_primary-light dark:text-text_primary-dark">
                  <strong>{profile.stats.following}</strong> <span className="text-text_secondary-light dark:text-text_secondary-dark">Following</span>
                </span>
                <span className="text-text_primary-light dark:text-text_primary-dark">
                  <strong>{profile.stats.followers}</strong> <span className="text-text_secondary-light dark:text-text_secondary-dark">Followers</span>
                </span>
              </div>
            </div>

            {/* Skills */}
            <div className="flex flex-wrap gap-2">
              {profile.skills.slice(0, 6).map((skill) => (
                <span key={skill} className="px-2 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-border-light/50 dark:border-border-dark/50">
          {[
            { id: 'posts', label: 'Posts', count: profile.stats.posts },
            { id: 'applications', label: 'Applications', count: userApplications.length },
            { id: 'likes', label: 'Likes', count: profile.stats.likes },
            { id: 'portfolio', label: 'Portfolio', count: null },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors relative ${activeTab === tab.id
                ? 'text-primary'
                : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark'
                }`}
            >
              <div className="flex items-center justify-center gap-1">
                {tab.label}
                {tab.count !== null && (
                  <span className="text-xs opacity-70">({tab.count})</span>
                )}
              </div>
              {activeTab === tab.id && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"></div>
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="min-h-96">
          {renderTabContent()}
        </div>
      </div>

      {/* Edit Profile Modal */}
      <EditProfileModal
        profile={profile}
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSave={handleSaveProfile}
      />
    </div>
  )
}
