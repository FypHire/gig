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

  return response.json().catch(() => {
    throw new ApiError(response.status, 'Server returned an invalid response. Please try again.')
  })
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

  async createPost(postData: {
    postedBy: string
    postedByOrganizationId?: string
    content: string
    images?: string[]
    hashtags?: string[]
    type?: 'social' | 'job'
    postType?: 'post' | 'job' | 'gig'
    commentsEnabled?: boolean
    location?: string
    scheduledDate?: string
  }) {
    const response = await fetch(`${API_BASE_URL}/api/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(postData)
    })
    return handleResponse<{ message: string; post: any }>(response)
  },

  // Comments API
  async getPostComments(postId: string, params?: { limit?: number; skip?: number; before?: string }) {
    const searchParams = new URLSearchParams()
    if (params?.limit) searchParams.set('limit', params.limit.toString())
    if (params?.skip) searchParams.set('skip', params.skip.toString())
    if (params?.before) searchParams.set('before', params.before)

    const url = `${API_BASE_URL}/api/posts/${postId}/comments${searchParams.toString() ? `?${searchParams}` : ''}`
    const response = await fetch(url)
    return handleResponse<{ success: boolean; comments: any[]; count: number; totalCount: number; hasMore: boolean }>(response)
  },

  async addComment(postId: string, userId: string, content: string) {
    const response = await fetch(`${API_BASE_URL}/api/posts/${postId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, content })
    })
    return handleResponse<{ success: boolean; message: string; data: any }>(response)
  },

  async updateComment(postId: string, commentId: string, userId: string, content: string) {
    const response = await fetch(`${API_BASE_URL}/api/posts/${postId}/comments/${commentId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, content })
    })
    return handleResponse<{ success: boolean; message: string; comment: any }>(response)
  },

  async deleteComment(postId: string, commentId: string, userId: string) {
    const response = await fetch(`${API_BASE_URL}/api/posts/${postId}/comments/${commentId}?userId=${userId}`, {
      method: 'DELETE'
    })
    return handleResponse<{ success: boolean; message: string }>(response)
  },

  // Likes API
  async toggleLike(postId: string, userId: string) {
    const response = await fetch(`${API_BASE_URL}/api/posts/${postId}/like`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId })
    })
    return handleResponse<{ success: boolean; message: string; isLiked: boolean; likeCount: number }>(response)
  },

  async getLikeStatus(postId: string, userId?: string) {
    const url = userId
      ? `${API_BASE_URL}/api/posts/${postId}/like?userId=${userId}`
      : `${API_BASE_URL}/api/posts/${postId}/like`

    const response = await fetch(url)
    return handleResponse<{ success: boolean; isLiked: boolean; likeCount: number }>(response)
  },

  // Comment likes API
  async toggleCommentLike(postId: string, commentId: string, userId: string) {
    const response = await fetch(`${API_BASE_URL}/api/posts/${postId}/comments/${commentId}/like`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId })
    })
    return handleResponse<{ success: boolean; message: string; isLiked: boolean; likeCount: number }>(response)
  },

  async getCommentLikeStatus(postId: string, commentId: string, userId?: string) {
    const url = userId
      ? `${API_BASE_URL}/api/posts/${postId}/comments/${commentId}/like?userId=${userId}`
      : `${API_BASE_URL}/api/posts/${postId}/comments/${commentId}/like`

    const response = await fetch(url)
    return handleResponse<{ success: boolean; isLiked: boolean; likeCount: number }>(response)
  },

  // Replies API
  async addReply(postId: string, commentId: string, userId: string, content: string) {
    const response = await fetch(`${API_BASE_URL}/api/posts/${postId}/comments/${commentId}/replies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, content })
    })
    return handleResponse<{ success: boolean; message: string; data: any }>(response)
  },

  async getCommentReplies(postId: string, commentId: string, params?: { limit?: number; skip?: number }) {
    const searchParams = new URLSearchParams()
    if (params?.limit) searchParams.set('limit', params.limit.toString())
    if (params?.skip) searchParams.set('skip', params.skip.toString())

    const url = `${API_BASE_URL}/api/posts/${postId}/comments/${commentId}/replies${searchParams.toString() ? `?${searchParams}` : ''}`
    const response = await fetch(url)
    return handleResponse<{ success: boolean; replies: any[]; count: number; totalCount: number; hasMore: boolean }>(response)
  },

  async deletePost(postId: string, userId: string) {
    const response = await fetch(`${API_BASE_URL}/api/posts?postId=${postId}&userId=${userId}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' }
    })
    return handleResponse<{ message: string }>(response)
  }
}

// Sync API functions (mutual connections)
export const syncApi = {
  async requestSync(targetUserId: string, userId: string) {
    const response = await fetch(`${API_BASE_URL}/api/users/${targetUserId}/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, action: 'request' })
    })
    return handleResponse<{ success: boolean; message: string; isSynced: boolean; hasPendingRequest: boolean; syncCount: number }>(response)
  },

  async acceptSync(targetUserId: string, userId: string) {
    const response = await fetch(`${API_BASE_URL}/api/users/${targetUserId}/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, action: 'accept' })
    })
    return handleResponse<{ success: boolean; message: string; isSynced: boolean; syncCount: number }>(response)
  },

  async rejectSync(targetUserId: string, userId: string) {
    const response = await fetch(`${API_BASE_URL}/api/users/${targetUserId}/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, action: 'reject' })
    })
    return handleResponse<{ success: boolean; message: string; isSynced: boolean }>(response)
  },

  async unsync(targetUserId: string, userId: string) {
    const response = await fetch(`${API_BASE_URL}/api/users/${targetUserId}/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, action: 'unsync' })
    })
    return handleResponse<{ success: boolean; message: string; isSynced: boolean; syncCount: number }>(response)
  },

  async getSyncStatus(targetUserId: string, userId?: string) {
    const url = userId
      ? `${API_BASE_URL}/api/users/${targetUserId}/sync?userId=${userId}`
      : `${API_BASE_URL}/api/users/${targetUserId}/sync`

    const response = await fetch(url)
    return handleResponse<{ success: boolean; isSynced: boolean; hasPendingRequest: boolean; isIncomingRequest: boolean; syncCount: number }>(response)
  },

  async getSyncedUsers(userId: string, params?: { limit?: number; page?: number }) {
    const searchParams = new URLSearchParams()
    if (params?.limit) searchParams.set('limit', params.limit.toString())
    if (params?.page) searchParams.set('page', params.page.toString())

    const response = await fetch(`${API_BASE_URL}/api/users/${userId}/synced?${searchParams}`)
    return handleResponse<{ success: boolean; syncedUsers: any[]; pagination: any }>(response)
  },

  async getSyncRequests(userId: string, type?: 'incoming' | 'outgoing' | 'all') {
    const searchParams = new URLSearchParams()
    if (type) searchParams.set('type', type)

    const response = await fetch(`${API_BASE_URL}/api/users/${userId}/sync-requests?${searchParams}`)
    return handleResponse<{ success: boolean; incoming: any[]; outgoing: any[]; all: any[] }>(response)
  }
}

// Public Profile API functions
export const publicProfileApi = {
  async getPublicProfile(userId: string, params?: { limit?: number; page?: number }) {
    const searchParams = new URLSearchParams()
    if (params?.limit) searchParams.set('limit', params.limit.toString())
    if (params?.page) searchParams.set('page', params.page.toString())

    const response = await fetch(`${API_BASE_URL}/api/users/${userId}/public?${searchParams}`)
    return handleResponse<{ success: boolean; user: any; posts: any[]; pagination: any }>(response)
  }
}

// Profile API functions
export const profileApi = {
  async updateProfile(userId: string, profileData: {
    profilePicture?: string
    bannerImage?: string
    name?: string
    bio?: string
    location?: string
    website?: string
    username?: string
    skills?: string[]
    projects?: any[]
    experience?: any[]
    education?: any[]
    openSourceContributions?: any[]
    resumes?: Array<{
      url: string
      uploadedAt: string
      fileName?: string
      isPublic?: boolean
    }>
  }) {
    const response = await fetch(`${API_BASE_URL}/api/users/${userId}/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profileData)
    })
    return handleResponse<{ success: boolean; message: string; user: any }>(response)
  }
}

// Saved Posts API functions
export const savedPostsApi = {
  async getSavedPosts(userId: string, params?: { limit?: number; page?: number }) {
    const searchParams = new URLSearchParams()
    if (params?.limit) searchParams.set('limit', params.limit.toString())
    if (params?.page) searchParams.set('page', params.page.toString())

    const response = await fetch(`${API_BASE_URL}/api/users/${userId}/saved?${searchParams}`)
    return handleResponse<{ success: boolean; posts: any[]; pagination: any }>(response)
  },

  async isPostSaved(userId: string, postId: string) {
    const response = await fetch(`${API_BASE_URL}/api/users/${userId}/saved/${postId}`)
    return handleResponse<{ success: boolean; isSaved: boolean; postId: string }>(response)
  },

  async toggleSavedPost(userId: string, postId: string) {
    const response = await fetch(`${API_BASE_URL}/api/users/${userId}/saved`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ postId })
    })
    return handleResponse<{ success: boolean; message: string; isSaved: boolean; savedCount: number }>(response)
  }
}