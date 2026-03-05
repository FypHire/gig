'use client'

import React, { useState, useEffect } from 'react'
import { TrendingUp, Sparkles, Users, BookOpen, Target, Zap } from 'lucide-react'
import { useUserStore as useUser } from '@/app/stores/userStore'

interface GraphRecommendations {
  jobs: any[]
  courses: any[]
  skills: any[]
  similarUsers: any[]
  networkJobs: any[]
}

/**
 * Smart Recommendations Panel
 * Displays AI-powered recommendations from Neo4j knowledge graph
 */
export default function SmartRecommendations() {
  const { user } = useUser()
  const [recommendations, setRecommendations] = useState<GraphRecommendations | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'jobs' | 'skills' | 'courses' | 'network'>('jobs')

  useEffect(() => {
    if (user) {
      loadRecommendations()
    }
  }, [user])

  async function loadRecommendations() {
    try {
      setLoading(true)
      const response = await fetch('/api/graph/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?._id,
          types: ['jobs', 'courses', 'skills', 'users', 'network-jobs'],
          limits: { jobs: 10, courses: 8, skills: 10, users: 5 }
        })
      })

      if (response.ok) {
        const { data } = await response.json()
        setRecommendations(data)
      }
    } catch (error) {
      console.error('Error loading recommendations:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return (
      <div className="p-6 text-center text-text_secondary-light dark:text-text_secondary-dark">
        <Sparkles className="mx-auto mb-2" size={32} />
        <p>Sign in to get personalized recommendations</p>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
        <p className="mt-4 text-text_secondary-light dark:text-text_secondary-dark">
          Analyzing your profile...
        </p>
      </div>
    )
  }

  if (!recommendations) {
    return (
      <div className="p-6 text-center text-text_secondary-light dark:text-text_secondary-dark">
        <p>No recommendations available yet.</p>
        <button
          onClick={loadRecommendations}
          className="mt-4 px-4 py-2 bg-primary text-black rounded-lg hover:bg-primary/90"
        >
          Refresh
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Sparkles className="text-primary" size={24} />
        <div>
          <h2 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark">
            Smart Recommendations
          </h2>
          <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
            Powered by AI knowledge graph
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        <TabButton
          active={activeTab === 'jobs'}
          onClick={() => setActiveTab('jobs')}
          icon={<Target size={16} />}
          label="Jobs"
          count={recommendations.jobs?.length || 0}
        />
        <TabButton
          active={activeTab === 'skills'}
          onClick={() => setActiveTab('skills')}
          icon={<TrendingUp size={16} />}
          label="Skills"
          count={recommendations.skills?.length || 0}
        />
        <TabButton
          active={activeTab === 'courses'}
          onClick={() => setActiveTab('courses')}
          icon={<BookOpen size={16} />}
          label="Courses"
          count={recommendations.courses?.length || 0}
        />
        <TabButton
          active={activeTab === 'network'}
          onClick={() => setActiveTab('network')}
          icon={<Users size={16} />}
          label="Network"
          count={recommendations.networkJobs?.length || 0}
        />
      </div>

      {/* Content */}
      <div className="space-y-3">
        {activeTab === 'jobs' && (
          <>
            {recommendations.jobs?.length > 0 ? (
              recommendations.jobs.map((job, idx) => (
                <JobRecommendationCard key={idx} job={job} />
              ))
            ) : (
              <EmptyState message="No job recommendations yet. Update your skills to get better matches!" />
            )}
          </>
        )}

        {activeTab === 'skills' && (
          <>
            {recommendations.skills?.length > 0 ? (
              <div className="space-y-3">
                <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                  Learn these skills to improve your job market fit:
                </p>
                {recommendations.skills.map((skill, idx) => (
                  <SkillRecommendationCard key={idx} skill={skill} />
                ))}
              </div>
            ) : (
              <EmptyState message="No skill recommendations available." />
            )}
          </>
        )}

        {activeTab === 'courses' && (
          <>
            {recommendations.courses?.length > 0 ? (
              recommendations.courses.map((course, idx) => (
                <CourseRecommendationCard key={idx} course={course} />
              ))
            ) : (
              <EmptyState message="No course recommendations yet." />
            )}
          </>
        )}

        {activeTab === 'network' && (
          <>
            {recommendations.networkJobs?.length > 0 ? (
              <div className="space-y-3">
                <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark flex items-center gap-2">
                  <Zap size={16} className="text-primary" />
                  Jobs from your network (higher chance of success!)
                </p>
                {recommendations.networkJobs.map((job, idx) => (
                  <NetworkJobCard key={idx} job={job} />
                ))}
              </div>
            ) : (
              <EmptyState message="Grow your network to see job opportunities from connections!" />
            )}
          </>
        )}
      </div>
    </div>
  )
}

function TabButton({ active, onClick, icon, label, count }: any) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
        active
          ? 'bg-primary text-black font-semibold'
          : 'bg-surface-light dark:bg-surface-dark text-text_secondary-light dark:text-text_secondary-dark hover:bg-primary/10'
      }`}
    >
      {icon}
      <span>{label}</span>
      <span className={`text-xs px-2 py-0.5 rounded-full ${
        active ? 'bg-black/20' : 'bg-primary/20'
      }`}>
        {count}
      </span>
    </button>
  )
}

function JobRecommendationCard({ job }: any) {
  const matchPercentage = Math.round(job.matchScore * 100)
  
  return (
    <div className="p-4 bg-surface-light dark:bg-surface-dark rounded-lg border border-border-light dark:border-border-dark hover:border-primary/50 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <h3 className="font-semibold text-text_primary-light dark:text-text_primary-dark">
            {job.title}
          </h3>
          <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mt-1">
            {job.location || 'Remote'} • {job.jobType || 'Full-time'}
          </p>
        </div>
        <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
          matchPercentage >= 70 ? 'bg-green-500/20 text-green-600 dark:text-green-400' :
          matchPercentage >= 40 ? 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400' :
          'bg-red-500/20 text-red-600 dark:text-red-400'
        }`}>
          {matchPercentage}% Match
        </div>
      </div>

      <div className="mt-3 space-y-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
            ✅ You have:
          </span>
          {job.matchedSkills?.slice(0, 3).map((skill: string) => (
            <span key={skill} className="text-xs px-2 py-1 bg-green-500/10 text-green-600 dark:text-green-400 rounded">
              {skill}
            </span>
          ))}
          {job.matchedSkills?.length > 3 && (
            <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
              +{job.matchedSkills.length - 3} more
            </span>
          )}
        </div>

        {job.allRequiredSkills?.filter((s: string) => !job.matchedSkills?.includes(s)).length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
              📚 Learn:
            </span>
            {job.allRequiredSkills
              .filter((s: string) => !job.matchedSkills?.includes(s))
              .slice(0, 3)
              .map((skill: string) => (
                <span key={skill} className="text-xs px-2 py-1 bg-orange-500/10 text-orange-600 dark:text-orange-400 rounded">
                  {skill}
                </span>
              ))}
          </div>
        )}
      </div>
    </div>
  )
}

function SkillRecommendationCard({ skill }: any) {
  return (
    <div className="p-3 bg-surface-light dark:bg-surface-dark rounded-lg border border-border-light dark:border-border-dark">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <h4 className="font-semibold text-text_primary-light dark:text-text_primary-dark capitalize">
            {skill.skill}
          </h4>
          <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mt-1">
            {skill.jobDemand} jobs require this • {skill.peersWithSkill} peers have this
          </p>
        </div>
        <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
          skill.jobDemand >= 10 ? 'bg-red-500/20 text-red-600 dark:text-red-400' :
          skill.jobDemand >= 5 ? 'bg-orange-500/20 text-orange-600 dark:text-orange-400' :
          'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400'
        }`}>
          {skill.jobDemand >= 10 ? '🔥 Hot' : skill.jobDemand >= 5 ? '📈 Rising' : '💡 Good'}
        </div>
      </div>
    </div>
  )
}

function CourseRecommendationCard({ course }: any) {
  return (
    <div className="p-3 bg-surface-light dark:bg-surface-dark rounded-lg border border-border-light dark:border-border-dark hover:border-primary/50 transition-colors">
      <div className="flex items-start gap-3">
        <div className="flex-1">
          <h4 className="font-semibold text-text_primary-light dark:text-text_primary-dark">
            {course.title}
          </h4>
          <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mt-1">
            {course.platform} • Teaches: {course.skillTaught}
          </p>
          <p className="text-xs text-primary mt-1">
            {course.jobDemand} jobs need this skill
          </p>
        </div>
      </div>
    </div>
  )
}

function NetworkJobCard({ job }: any) {
  return (
    <div className="p-4 bg-surface-light dark:bg-surface-dark rounded-lg border border-primary/30 hover:border-primary/50 transition-colors">
      <div className="flex items-start gap-3">
        <div className="p-2 bg-primary/10 rounded-full">
          <Users size={20} className="text-primary" />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-text_primary-light dark:text-text_primary-dark">
            {job.title}
          </h3>
          <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mt-1">
            Posted by {job.postedBy} • {job.connectionDegree === 1 ? 'Direct connection' : '2nd degree connection'}
          </p>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-xs px-2 py-1 bg-primary/20 text-primary rounded">
              {job.jobType || 'Full-time'}
            </span>
            <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
              Higher response rate from network
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="p-8 text-center text-text_secondary-light dark:text-text_secondary-dark">
      <p>{message}</p>
    </div>
  )
}
