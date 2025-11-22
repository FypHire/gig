'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { MapPin, Link as LinkIcon, Calendar, Briefcase, ArrowLeft, Loader2, MessageSquare, Code, Star, ExternalLink, FileText, Edit3, Play, Pause } from 'lucide-react'
import SocialPost from '@/app/dashboard/components/SocialPost'
import SyncButton from '@/app/dashboard/components/SyncButton'
import { useUser } from '@/app/contexts/UserContext'

// Utility function to get first letter capitalized
const getFirstLetter = (text: string | undefined | null): string => {
  if (!text || text.trim().length === 0) return '?'
  return text.trim()[0].toUpperCase()
}

export default function ProfilePage() {
  const params = useParams()
  const router = useRouter()
  const username = params.username as string
  const { user: currentUser } = useUser()
  
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [userData, setUserData] = useState<any>(null)
  const [posts, setPosts] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState('posts')
  const [syncCount, setSyncCount] = useState(0)

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true)
        setError(null)

        // First, get user ID from username
        const usernameResponse = await fetch(`/api/users/username/${username}`)
        if (!usernameResponse.ok) {
          throw new Error('User not found')
        }
        
        const { userId } = await usernameResponse.json()

        // Then fetch full public profile
        const profileResponse = await fetch(`/api/users/${userId}/public`)
        if (!profileResponse.ok) {
          throw new Error('Failed to load profile')
        }

        const data = await profileResponse.json()
        setUserData(data.user)
        setPosts(data.posts)
        setSyncCount(data.user.stats?.synced || 0)
      } catch (err: any) {
        console.error('Error loading profile:', err)
        setError(err.message || 'Failed to load profile')
      } finally {
        setLoading(false)
      }
    }

    if (username) {
      loadProfile()
    }
  }, [username])

  if (loading) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-text_secondary-light dark:text-text_secondary-dark">Loading profile...</p>
        </div>
      </div>
    )
  }

  if (error || !userData) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">
            User Not Found
          </h2>
          <p className="text-text_secondary-light dark:text-text_secondary-dark mb-4">
            {error || 'The profile you are looking for does not exist.'}
          </p>
          <button
            onClick={() => router.back()}
            className="px-4 py-2 bg-primary hover:bg-primary/90 text-black rounded-lg font-medium transition-all"
          >
            Go Back
          </button>
        </div>
      </div>
    )
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', { 
      month: 'long', 
      year: 'numeric' 
    })
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'posts':
        return (
          <div className="space-y-6">
            {posts.map((post, index) => (
              <div
                key={post.id}
                className="transform transition-all duration-300 hover:scale-[1.02] hover:shadow-lg"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <SocialPost
                  post={{
                    ...post,
                    profilePicture: userData.profilePicture,
                    author: userData.name,
                    username: username
                  }}
                />
              </div>
            ))}
            {posts.length === 0 && (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MessageSquare size={32} className="text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                  No posts yet
                </h3>
                <p className="text-text_secondary-light dark:text-text_secondary-dark">
                  This user hasn't shared anything yet
                </p>
              </div>
            )}
          </div>
        )
      case 'portfolio':
        return (
          <div className="p-4 space-y-6">
            {/* Skills */}
            {userData.skills && userData.skills.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark mb-4">Skills & Expertise</h3>
                <div className="flex flex-wrap gap-3">
                  {userData.skills.map((skill: string, index: number) => (
                    <span
                      key={skill}
                      className="px-3 py-2 bg-gradient-to-r from-primary/20 to-primary/10 text-primary text-sm font-semibold rounded-full border border-primary/20 hover:from-primary/30 hover:to-primary/20 hover:scale-105 transition-all duration-300 cursor-pointer shadow-sm hover:shadow-md"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Projects */}
            {userData.projects && userData.projects.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark mb-4">Projects</h3>
                <div className="space-y-4">
                  {userData.projects.map((project: any, index: number) => (
                    <div key={index} className="p-6 bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl border border-border-light/20 dark:border-border-dark/20 hover:shadow-lg transition-all duration-300 group">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-accent/20 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform duration-300">
                          <span className="text-primary text-lg font-bold">{getFirstLetter(project.name)}</span>
                        </div>
                        <div className="flex-1 space-y-3">
                          <h4 className="font-bold text-text_primary-light dark:text-text_primary-dark text-xl">{project.name}</h4>
                          {project.description && (
                            <p className="text-sm text-text_primary-light dark:text-text_primary-dark">{project.description}</p>
                          )}
                          {project.url && (
                            <a
                              href={project.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition-colors text-sm font-medium"
                            >
                              <ExternalLink size={14} />
                              View Project →
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Experience */}
            {userData.experience && userData.experience.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark mb-6 flex items-center gap-2">
                  <div className="w-6 h-6 bg-primary/10 rounded-lg flex items-center justify-center">
                    <span className="text-primary text-sm font-bold">💼</span>
                  </div>
                  Professional Experience
                </h3>
                <div className="space-y-4">
                  {userData.experience.map((exp: any, index: number) => (
                    <div key={index} className="p-6 bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl border border-border-light/20 dark:border-border-dark/20 hover:shadow-lg transition-all duration-300 group">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-accent/20 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform duration-300">
                          <span className="text-primary text-lg font-bold">{getFirstLetter(exp.company)}</span>
                        </div>
                        <div className="flex-1">
                          <h4 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark mb-1">{exp.title}</h4>
                          <div className="flex items-center gap-2 mb-3">
                            <span className="text-accent font-semibold text-sm">{exp.company}</span>
                            {exp.employmentType && (
                              <>
                                <span className="text-text_secondary-light dark:text-text_secondary-dark">•</span>
                                <span className="text-text_secondary-light dark:text-text_secondary-dark text-sm">{exp.employmentType}</span>
                              </>
                            )}
                          </div>
                          {exp.description && <p className="text-text_primary-light dark:text-text_primary-dark leading-relaxed">{exp.description}</p>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Education */}
            {userData.education && userData.education.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark mb-6 flex items-center gap-2">
                  <div className="w-6 h-6 bg-accent/10 rounded-lg flex items-center justify-center">
                    <span className="text-accent text-sm font-bold">🎓</span>
                  </div>
                  Education
                </h3>
                <div className="space-y-4">
                  {userData.education.map((edu: any, index: number) => (
                    <div key={index} className="p-6 bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl border border-border-light/20 dark:border-border-dark/20 hover:shadow-lg transition-all duration-300 group">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-accent/20 to-accent/10 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform duration-300">
                          <span className="text-accent text-lg font-bold">{getFirstLetter(edu.school)}</span>
                        </div>
                        <div className="flex-1">
                          <h4 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark mb-1">{edu.degree || 'Degree'}</h4>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-accent font-semibold text-sm">{edu.school}</span>
                            {edu.fieldOfStudy && (
                              <>
                                <span className="text-text_secondary-light dark:text-text_secondary-dark">•</span>
                                <span className="text-text_secondary-light dark:text-text_secondary-dark text-sm">{edu.fieldOfStudy}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Empty state */}
            {(!userData.skills || userData.skills.length === 0) &&
             (!userData.projects || userData.projects.length === 0) &&
             (!userData.experience || userData.experience.length === 0) &&
             (!userData.education || userData.education.length === 0) && (
              <div className="text-center py-12">
                <div className="text-4xl mb-2">📋</div>
                <p className="text-text_secondary-light dark:text-text_secondary-dark">
                  No portfolio information available
                </p>
              </div>
            )}
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      <div className="w-full max-w-6xl mx-auto">
        {/* Profile Banner */}
        <div className="relative group">
          {/* Banner Image */}
          <div className="h-48 md:h-64 bg-gradient-to-br from-primary/30 via-accent/20 to-primary/40 rounded-t-xl overflow-hidden relative">
            {userData.bannerImage ? (
              <img src={userData.bannerImage} alt="Banner" className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary/40 via-accent/30 to-primary/50 flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse"></div>
                <div className="text-6xl opacity-60 animate-bounce">🌊</div>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent"></div>
          </div>

          {/* Profile Info Overlay */}
          <div className="absolute -bottom-16 left-4 md:left-6">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-surface-light dark:border-surface-dark overflow-hidden bg-gradient-to-br from-primary to-accent shadow-2xl">
              {userData.profilePicture ? (
                <img src={userData.profilePicture} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white text-2xl md:text-3xl font-bold bg-gradient-to-br from-primary to-accent">
                  {userData.name?.[0]?.toUpperCase() || '?'}
                </div>
              )}
            </div>
          </div>

          {/* Back Button */}
          <div className="absolute top-4 left-4">
            <button
              onClick={() => router.back()}
              className="px-4 py-2 bg-white/10 dark:bg-black/20 backdrop-blur-md text-white rounded-full text-sm font-medium hover:bg-white/20 dark:hover:bg-black/30 transition-all duration-300 flex items-center gap-2 border border-white/20 hover:border-white/30 shadow-lg hover:shadow-xl"
            >
              <ArrowLeft size={16} />
              Back
            </button>
          </div>
        </div>

        {/* Profile Content */}
        <div className="bg-surface-light dark:bg-surface-dark rounded-b-xl border-x border-b border-border-light/50 dark:border-border-dark/50">
          {/* Profile Header */}
          <div className="pt-20 pb-6 px-4 md:px-6 border-b border-border-light/50 dark:border-border-dark/50">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-2xl md:text-3xl font-bold text-text_primary-light dark:text-text_primary-dark bg-gradient-to-r from-text_primary-light to-primary dark:from-text_primary-dark dark:to-primary bg-clip-text text-transparent">
                    {userData.name}
                  </h1>
                  <div className="px-2 py-1 bg-accent/20 text-accent text-xs font-semibold rounded-full border border-accent/30">
                    Verified
                  </div>
                </div>
                <p className="text-text_secondary-light dark:text-text_secondary-dark text-lg mb-4">
                  @{username}
                </p>

                {userData.bio && (
                  <p className="text-text_primary-light dark:text-text_primary-dark mt-3 leading-relaxed text-base mb-4">
                    {userData.bio}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-6 mt-4 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                  {userData.location && (
                    <div className="flex items-center gap-2 hover:text-primary transition-colors duration-200 cursor-pointer group">
                      <div className="p-1.5 bg-surface-light dark:bg-surface-dark rounded-lg group-hover:bg-primary/10 transition-colors duration-200">
                        <MapPin size={16} className="group-hover:text-primary transition-colors duration-200" />
                      </div>
                      <span className="font-medium">{userData.location}</span>
                    </div>
                  )}
                  {userData.website && (
                    <div className="flex items-center gap-2 hover:text-primary transition-colors duration-200 cursor-pointer group">
                      <div className="p-1.5 bg-surface-light dark:bg-surface-dark rounded-lg group-hover:bg-primary/10 transition-colors duration-200">
                        <LinkIcon size={16} className="group-hover:text-primary transition-colors duration-200" />
                      </div>
                      <a href={userData.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-medium">
                        {userData.website?.replace('https://', '')}
                      </a>
                    </div>
                  )}
                  <div className="flex items-center gap-2 hover:text-primary transition-colors duration-200 cursor-pointer group">
                    <div className="p-1.5 bg-surface-light dark:bg-surface-dark rounded-lg group-hover:bg-primary/10 transition-colors duration-200">
                      <Calendar size={16} className="group-hover:text-primary transition-colors duration-200" />
                    </div>
                    <span className="font-medium">Joined {formatDate(userData.joinedDate)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-6">
                  <div className="flex gap-8 text-sm">
                    <div className="flex items-center gap-2 hover:scale-105 transition-transform duration-200 cursor-pointer group">
                      <span className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark group-hover:text-primary transition-colors duration-200">
                        {syncCount}
                      </span>
                      <span className="text-text_secondary-light dark:text-text_secondary-dark font-medium">Sync</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark">
                        {posts.length}
                      </span>
                      <span className="text-text_secondary-light dark:text-text_secondary-dark font-medium">Posts</span>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    {currentUser && userData._id && (
                      <SyncButton
                        targetUserId={userData._id}
                        targetUserName={userData.name}
                        showCounts={false}
                        onSyncChange={(isSynced, newSyncCount) => {
                          setSyncCount(newSyncCount)
                        }}
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-border-light/50 dark:border-border-dark/50 bg-background-light/50 dark:bg-background-dark/50">
            {[
              { id: 'posts', label: 'Posts', count: posts.length },
              { id: 'portfolio', label: 'Portfolio', count: null },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 px-6 py-4 text-sm font-semibold transition-all duration-300 relative group ${
                  activeTab === tab.id
                    ? 'text-primary bg-primary/5'
                    : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark hover:bg-surface-light/50 dark:hover:bg-surface-dark/50'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <span className="relative">
                    {tab.label}
                    {tab.count !== null && (
                      <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${
                        activeTab === tab.id
                          ? 'bg-primary/20 text-primary'
                          : 'bg-surface-light dark:bg-surface-dark text-text_secondary-light dark:text-text_secondary-dark'
                      }`}>
                        {tab.count}
                      </span>
                    )}
                  </span>
                </div>
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary to-accent rounded-t-full"></div>
                )}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="min-h-96 bg-gradient-to-br from-background-light/30 to-surface-light/30 dark:from-background-dark/30 dark:to-surface-dark/30">
            <div className="p-6">
              {renderTabContent()}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
