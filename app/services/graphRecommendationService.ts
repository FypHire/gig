import { KnowledgeGraph } from '@/lib/knowledgeGraph'

/**
 * Graph-based Recommendation Service
 * Provides easy-to-use functions for getting recommendations
 */

export interface JobRecommendation {
  jobId: string
  title: string
  jobType: string
  salary: string
  location: string
  postedBy: string
  matchScore: number
  skillMatches: number
  matchedSkills: string[]
  allRequiredSkills: string[]
}

export interface CourseRecommendation {
  courseId: string
  title: string
  platform: string
  skillTaught: string
  jobDemand: number
}

export interface SkillRecommendation {
  skill: string
  jobDemand: number
  peersWithSkill: number
}

export interface UserRecommendation {
  userId: string
  name: string
  email: string
  isProfessional: boolean
  sharedSkills: number
  companies: string[]
}

export interface RoadmapRecommendation {
  roadmapId: string
  title: string
  goal: string
  newSkillsCount: number
  marketDemand: number
}

class GraphRecommendationService {
  /**
   * Get all recommendations for a user
   */
  async getAllRecommendations(userId: string, options: {
    jobLimit?: number
    courseLimit?: number
    skillLimit?: number
    userLimit?: number
    roadmapLimit?: number
  } = {}) {
    const {
      jobLimit = 10,
      courseLimit = 10,
      skillLimit = 10,
      userLimit = 10,
      roadmapLimit = 5
    } = options

    const [jobs, courses, skills, users, roadmaps, networkJobs] = await Promise.all([
      KnowledgeGraph.getJobRecommendations(userId, jobLimit),
      KnowledgeGraph.getCourseRecommendations(userId, courseLimit),
      KnowledgeGraph.getSkillRecommendations(userId, skillLimit),
      KnowledgeGraph.getSimilarUsers(userId, userLimit),
      KnowledgeGraph.getRoadmapRecommendations(userId, roadmapLimit),
      KnowledgeGraph.getNetworkJobRecommendations(userId, jobLimit)
    ])

    return {
      jobs: jobs as JobRecommendation[],
      courses: courses as CourseRecommendation[],
      skills: skills as SkillRecommendation[],
      similarUsers: users as UserRecommendation[],
      roadmaps: roadmaps as RoadmapRecommendation[],
      networkJobs: networkJobs,
      generatedAt: new Date().toISOString()
    }
  }

  /**
   * Get job recommendations with enriched data
   */
  async getEnrichedJobRecommendations(userId: string, limit: number = 10) {
    const recommendations = await KnowledgeGraph.getJobRecommendations(userId, limit)
    
    return recommendations.map((rec: any) => ({
      ...rec,
      matchPercentage: Math.round(rec.matchScore * 100),
      missingSkills: rec.allRequiredSkills.filter(
        (skill: string) => !rec.matchedSkills.includes(skill)
      ),
      priority: rec.matchScore > 0.7 ? 'high' : rec.matchScore > 0.4 ? 'medium' : 'low'
    }))
  }

  /**
   * Get learning path recommendations (courses + roadmaps)
   */
  async getLearningRecommendations(userId: string, limit: number = 10) {
    const [courses, roadmaps, skills] = await Promise.all([
      KnowledgeGraph.getCourseRecommendations(userId, limit),
      KnowledgeGraph.getRoadmapRecommendations(userId, 5),
      KnowledgeGraph.getSkillRecommendations(userId, 10)
    ])

    return {
      courses,
      roadmaps,
      suggestedSkills: skills,
      learningPath: this.generateLearningPath(skills, courses, roadmaps)
    }
  }

  /**
   * Generate a prioritized learning path
   */
  private generateLearningPath(skills: any[], courses: any[], roadmaps: any[]) {
    // Combine and prioritize based on job demand
    const path = []

    // High-priority skills with courses
    const highPrioritySkills = skills.filter((s: any) => s.jobDemand > 5)
    for (const skill of highPrioritySkills.slice(0, 3)) {
      const relatedCourses = courses.filter((c: any) => 
        c.skillTaught.toLowerCase().includes(skill.skill.toLowerCase())
      )
      
      if (relatedCourses.length > 0) {
        path.push({
          skill: skill.skill,
          priority: 'high',
          jobDemand: skill.jobDemand,
          courses: relatedCourses.slice(0, 2)
        })
      }
    }

    // Add top roadmaps
    for (const roadmap of roadmaps.slice(0, 2)) {
      path.push({
        type: 'roadmap',
        priority: roadmap.marketDemand > 10 ? 'high' : 'medium',
        ...roadmap
      })
    }

    return path
  }

  /**
   * Get network-based recommendations
   */
  async getNetworkRecommendations(userId: string) {
    const [networkJobs, similarUsers] = await Promise.all([
      KnowledgeGraph.getNetworkJobRecommendations(userId, 10),
      KnowledgeGraph.getSimilarUsers(userId, 10)
    ])

    return {
      jobs: networkJobs,
      connections: similarUsers,
      networkStrength: similarUsers.reduce((sum: number, u: any) => sum + u.sharedSkills, 0)
    }
  }

  /**
   * Get skill gap analysis with recommendations
   */
  async getSkillGapWithRecommendations(userId: string, jobId: string) {
    const skillGap = await KnowledgeGraph.analyzeSkillGap(userId, jobId)
    
    if (!skillGap) {
      return null
    }

    // Get courses for missing skills
    const courses = await KnowledgeGraph.getCourseRecommendations(userId, 10)
    
    // Filter courses that teach missing skills
    const relevantCourses = courses.filter((c: any) => 
      skillGap.missingSkills.some((s: string) => 
        c.skillTaught.toLowerCase().includes(s.toLowerCase())
      )
    )

    return {
      ...skillGap,
      matchPercentage: Math.round(skillGap.matchPercentage * 100),
      readiness: skillGap.matchPercentage > 0.8 ? 'ready' : 
                 skillGap.matchPercentage > 0.5 ? 'almost' : 'needs-learning',
      recommendedCourses: relevantCourses,
      estimatedLearningTime: this.estimateLearningTime(skillGap.missingSkills.length)
    }
  }

  /**
   * Estimate learning time based on missing skills
   */
  private estimateLearningTime(missingSkillsCount: number): string {
    if (missingSkillsCount === 0) return '0 weeks'
    if (missingSkillsCount <= 2) return '2-4 weeks'
    if (missingSkillsCount <= 4) return '1-2 months'
    if (missingSkillsCount <= 6) return '2-3 months'
    return '3-6 months'
  }

  /**
   * Get trending insights
   */
  async getTrendingInsights(limit: number = 20) {
    const trendingSkills = await KnowledgeGraph.getTrendingSkills(limit)
    
    return {
      topSkills: trendingSkills.slice(0, 10),
      emergingSkills: trendingSkills.slice(10, 20),
      insights: this.generateInsights(trendingSkills)
    }
  }

  /**
   * Generate insights from trending data
   */
  private generateInsights(trendingSkills: any[]) {
    const insights = []

    // Most in-demand skill
    if (trendingSkills.length > 0) {
      insights.push({
        type: 'most-demanded',
        message: `${trendingSkills[0].skill} is the most in-demand skill with ${trendingSkills[0].demand} job openings`
      })
    }

    // Skills with high growth
    const highDemandSkills = trendingSkills.filter((s: any) => s.demand > 10)
    if (highDemandSkills.length > 0) {
      insights.push({
        type: 'high-demand',
        message: `${highDemandSkills.length} skills have high market demand (10+ job openings)`
      })
    }

    return insights
  }
}

export const graphRecommendationService = new GraphRecommendationService()
