export interface College {
  _id: string
  name: string
  city: string
  state: string
  createdAt?: string
  updatedAt?: string
}

export interface CollegeFilters {
  search?: string
  state?: string
  city?: string
  page?: number
  limit?: number
}

export interface CollegeResponse {
  success: boolean
  data: College[]
  pagination?: {
    page: number
    limit: number
    total: number
    pages: number
  }
  error?: string
}

export interface SingleCollegeResponse {
  success: boolean
  data?: College
  error?: string
  message?: string
}

class CollegeService {
  private baseUrl = '/api/colleges'

  // Fetch all colleges with filters
  async getColleges(filters: CollegeFilters = {}): Promise<CollegeResponse> {
    try {
      const params = new URLSearchParams()
      
      if (filters.search) params.append('search', filters.search)
      if (filters.state) params.append('state', filters.state)
      if (filters.city) params.append('city', filters.city)
      if (filters.page) params.append('page', filters.page.toString())
      if (filters.limit) params.append('limit', filters.limit.toString())

      const response = await fetch(`${this.baseUrl}?${params.toString()}`)
      return await response.json()
    } catch (error: any) {
      return {
        success: false,
        data: [],
        error: error.message || 'Failed to fetch colleges'
      }
    }
  }

  // Get a single college by ID
  async getCollegeById(id: string): Promise<SingleCollegeResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/${id}`)
      return await response.json()
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to fetch college'
      }
    }
  }

  // Add a new college (Admin only)
  async addCollege(college: Omit<College, '_id'>): Promise<SingleCollegeResponse> {
    try {
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(college)
      })
      return await response.json()
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to add college'
      }
    }
  }

  // Update a college (Admin only)
  async updateCollege(id: string, college: Partial<College>): Promise<SingleCollegeResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(college)
      })
      return await response.json()
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to update college'
      }
    }
  }

  // Delete a college (Admin only)
  async deleteCollege(id: string): Promise<SingleCollegeResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/${id}`, {
        method: 'DELETE'
      })
      return await response.json()
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to delete college'
      }
    }
  }

  // Get all states
  async getStates(): Promise<{ success: boolean; data: string[]; error?: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/states`)
      return await response.json()
    } catch (error: any) {
      return {
        success: false,
        data: [],
        error: error.message || 'Failed to fetch states'
      }
    }
  }

  // Get all cities (optionally filtered by state)
  async getCities(state?: string): Promise<{ success: boolean; data: string[]; error?: string }> {
    try {
      const url = state ? `${this.baseUrl}/cities?state=${state}` : `${this.baseUrl}/cities`
      const response = await fetch(url)
      return await response.json()
    } catch (error: any) {
      return {
        success: false,
        data: [],
        error: error.message || 'Failed to fetch cities'
      }
    }
  }
}

export const collegeService = new CollegeService()
