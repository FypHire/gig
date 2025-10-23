const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || ''

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
    this.name = 'ApiError'
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
    throw new ApiError(response.status, errorData.error || 'Request failed')
  }
  
  return response.json()
}

// User API functions
export const userApi = {
  async getUsers(params?: {
    search?: string
    isProfessional?: boolean
    limit?: number
    page?: number
  }) {
    const searchParams = new URLSearchParams()
    if (params?.search) searchParams.set('search', params.search)
    if (params?.isProfessional !== undefined) searchParams.set('isProfessional', params.isProfessional.toString())
    if (params?.limit) searchParams.set('limit', params.limit.toString())
    if (params?.page) searchParams.set('page', params.page.toString())
    
    const response = await fetch(`${API_BASE_URL}/api/users?${searchParams}`)
    return handleResponse<{ users: any[]; pagination: any }>(response)
  },

  async getUserById(id: string) {
    const response = await fetch(`${API_BASE_URL}/api/users/${id}`)
    return handleResponse<{ user: any }>(response)
  },

  async getUserByEmail(email: string) {
    const response = await fetch(`${API_BASE_URL}/api/users/email/${encodeURIComponent(email)}`)
    return handleResponse<{ user: any }>(response)
  },

  async createUser(userData: {
    authId?: string
    name: string
    email: string
    bio?: string
    isProfessional?: boolean
    professionalDetails?: any
  }) {
    const response = await fetch(`${API_BASE_URL}/api/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    })
    return handleResponse<{ message: string; user: any }>(response)
  },

  async updateUser(id: string, userData: any) {
    const response = await fetch(`${API_BASE_URL}/api/users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    })
    return handleResponse<{ message: string; user: any }>(response)
  }
}

// Job API functions
export const jobApi = {
  async getJobs(params?: {
    search?: string
    jobType?: string
    location?: string
    isActive?: boolean
    postedBy?: string
    limit?: number
    page?: number
  }) {
    const searchParams = new URLSearchParams()
    if (params?.search) searchParams.set('search', params.search)
    if (params?.jobType) searchParams.set('jobType', params.jobType)
    if (params?.location) searchParams.set('location', params.location)
    if (params?.isActive !== undefined) searchParams.set('isActive', params.isActive.toString())
    if (params?.postedBy) searchParams.set('postedBy', params.postedBy)
    if (params?.limit) searchParams.set('limit', params.limit.toString())
    if (params?.page) searchParams.set('page', params.page.toString())
    
    const response = await fetch(`${API_BASE_URL}/api/jobs?${searchParams}`)
    return handleResponse<{ jobs: any[]; pagination: any }>(response)
  },

  async getJobById(id: string) {
    const response = await fetch(`${API_BASE_URL}/api/jobs/${id}`)
    return handleResponse<{ job: any }>(response)
  },

  async createJob(jobData: any) {
    const response = await fetch(`${API_BASE_URL}/api/jobs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(jobData)
    })
    return handleResponse<{ message: string; job: any }>(response)
  },

  async updateJob(id: string, jobData: any) {
    const response = await fetch(`${API_BASE_URL}/api/jobs/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(jobData)
    })
    return handleResponse<{ message: string; job: any }>(response)
  },

  async deleteJob(id: string) {
    const response = await fetch(`${API_BASE_URL}/api/jobs/${id}`, {
      method: 'DELETE'
    })
    return handleResponse<{ message: string }>(response)
  },

  async applyToJob(jobId: string, userId: string) {
    const response = await fetch(`${API_BASE_URL}/api/jobs/${jobId}/apply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId })
    })
    return handleResponse<{ message: string; applicantsCount: number }>(response)
  },

  async getJobApplications(jobId: string) {
    const response = await fetch(`${API_BASE_URL}/api/jobs/${jobId}/applicants`)
    return handleResponse<{ success: boolean; applicants: any[]; jobTitle: string; company: string; totalApplicants: number }>(response)
  },

  async checkApplicationStatus(jobId: string, userId: string) {
    const response = await fetch(`${API_BASE_URL}/api/jobs/${jobId}/check-application?userId=${userId}`)
    return handleResponse<{ hasApplied: boolean; applicationStatus?: string }>(response)
  }
}

// Posts API functions
export const postsApi = {
  async getPosts(params?: {
    search?: string
    type?: string
    postType?: string
    postedBy?: string
    limit?: number
    page?: number
  }) {
    const searchParams = new URLSearchParams()
    if (params?.search) searchParams.set('search', params.search)
    if (params?.type) searchParams.set('type', params.type)
    if (params?.postType) searchParams.set('postType', params.postType)
    if (params?.postedBy) searchParams.set('postedBy', params.postedBy)
    if (params?.limit) searchParams.set('limit', params.limit.toString())
    if (params?.page) searchParams.set('page', params.page.toString())
    
    const response = await fetch(`${API_BASE_URL}/api/posts?${searchParams}`)
    return handleResponse<{ posts: any[]; pagination: any }>(response)
  },

  async createPost(postData: any) {
    const response = await fetch(`${API_BASE_URL}/api/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(postData)
    })
    return handleResponse<{ message: string; post: any }>(response)
  }
}

// Professional verification API functions
export const professionalApi = {
  async submitVerification(userId: string, professionalDetails: any) {
    const response = await fetch(`${API_BASE_URL}/api/professionals/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, professionalDetails })
    })
    return handleResponse<{ message: string; user: any }>(response)
  },

  async getPendingVerifications(params?: {
    status?: string
    limit?: number
    page?: number
  }) {
    const searchParams = new URLSearchParams()
    if (params?.status) searchParams.set('status', params.status)
    if (params?.limit) searchParams.set('limit', params.limit.toString())
    if (params?.page) searchParams.set('page', params.page.toString())
    
    const response = await fetch(`${API_BASE_URL}/api/professionals/verify?${searchParams}`)
    return handleResponse<{ professionals: any[]; pagination: any }>(response)
  },

  async updateVerificationStatus(id: string, status: 'approved' | 'rejected', reviewedBy?: string) {
    const response = await fetch(`${API_BASE_URL}/api/professionals/verify/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, reviewedBy })
    })
    return handleResponse<{ message: string; user: any }>(response)
  },

  async getProfessionalDetails(userId: string) {
    const response = await fetch(`${API_BASE_URL}/api/professionals/details?userId=${userId}`)
    return handleResponse<{ success: boolean; professionalDetails: any; isProfessional: boolean; user: any }>(response)
  },

  async updateProfessionalDetails(userId: string, professionalDetails: any) {
    const response = await fetch(`${API_BASE_URL}/api/professionals/details`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, professionalDetails })
    })
    return handleResponse<{ success: boolean; message: string; professionalDetails: any }>(response)
  },

  async getStats(userId: string) {
    const response = await fetch(`${API_BASE_URL}/api/professionals/stats?userId=${userId}`)
    return handleResponse<{ success: boolean; stats: any }>(response)
  }
}

export const applicationApi = {
  async applyForJob(jobId: string, userId: string, userDetails: any) {
    const response = await fetch(`${API_BASE_URL}/api/jobs/${jobId}/apply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, userDetails })
    })
    return handleResponse<{ success: boolean; message: string; application: any }>(response)
  },

  async getJobApplications(jobId: string) {
    const response = await fetch(`${API_BASE_URL}/api/jobs/${jobId}/apply`)
    return handleResponse<{ success: boolean; applicants: any[] }>(response)
  },

  async getUserApplications(userId: string) {
    const response = await fetch(`${API_BASE_URL}/api/users/${userId}/applications`)
    return handleResponse<{ success: boolean; applications: any[]; count: number }>(response)
  }
}