export interface Course {
  id: string
  title: string
  description: string
  thumbnail: string
  platform: string
  url: string
  instructor: string
  price: string
  level: string
  duration: string
  rating: number | null
}

export interface CourseRecommendation {
  topic: string
  reason: string
  level: string
  duration: string
  skills: string[]
  priority: string
}

export interface CourseSearchFilters {
  query: string
  platform?: string
  level?: string
  page?: number
  limit?: number
}

class CourseService {
  private baseUrl = '/api/courses'

  // Search courses across platforms
  async searchCourses(filters: CourseSearchFilters) {
    try {
      const params = new URLSearchParams()
      params.append('query', filters.query)
      if (filters.platform) params.append('platform', filters.platform)
      if (filters.level) params.append('level', filters.level)
      if (filters.page) params.append('page', filters.page.toString())
      if (filters.limit) params.append('limit', filters.limit.toString())

      const response = await fetch(`${this.baseUrl}/search?${params.toString()}`)
      return await response.json()
    } catch (error: any) {
      return {
        success: false,
        data: [],
        error: error.message || 'Failed to search courses'
      }
    }
  }

  // Get AI-powered recommendations
  async getRecommendations(userId: string, skills?: string[], goal?: string) {
    try {
      const response = await fetch(`${this.baseUrl}/recommendations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ userId, skills, goal })
      })
      return await response.json()
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to get recommendations'
      }
    }
  }

  // Save course to user's saved list
  async saveCourse(userId: string, course: Course) {
    try {
      const response = await fetch(`${this.baseUrl}/saved`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ userId, course })
      })
      return await response.json()
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to save course'
      }
    }
  }

  // Get user's saved courses
  async getSavedCourses(userId: string) {
    try {
      const response = await fetch(`${this.baseUrl}/saved?userId=${userId}`)
      return await response.json()
    } catch (error: any) {
      return {
        success: false,
        data: [],
        error: error.message || 'Failed to get saved courses'
      }
    }
  }

  // Get stored recommendations from DB
  async getStoredRecommendations(userId: string) {
    try {
      const response = await fetch(`${this.baseUrl}/recommendations?userId=${userId}`)
      return await response.json()
    } catch (error: any) {
      return {
        success: false,
        data: { recommendations: [] },
        error: error.message || 'Failed to get stored recommendations'
      }
    }
  }

  // Delete a specific recommendation
  async deleteRecommendation(recommendationId: string, userId: string) {
    try {
      const response = await fetch(
        `${this.baseUrl}/recommendations?id=${recommendationId}&userId=${userId}`,
        { method: 'DELETE' }
      )
      return await response.json()
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to delete recommendation'
      }
    }
  }
}

export const courseService = new CourseService()
