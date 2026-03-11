export interface User {
  _id: string
  authId: string
  name: string
  email: string
  bio?: string
  isProfessional: boolean
  professionalDetails?: ProfessionalDetails
  createdAt: string
  profilePicture?: string
  syncedUsers?: string[]
  location?: string
  website?: string
  bannerImage?: string
  bioVideoUrl?: string
  skills?: string[]
  projects?: Project[]
  experience?: Experience[]
  education?: Education[]
  openSourceContributions?: OpenSourceContribution[]
  resumes?: Array<{
    url: string
    uploadedAt: Date | string
    fileName?: string
  }>
  likes?: string[]
}

export interface Project {
  name: string
  description: string
  skills?: string[]
  media?: string[]
  isCurrentlyWorking?: boolean
  startMonth?: string
  startYear?: string
  endMonth?: string
  endYear?: string
  contributors?: string[]
  associatedWith?: string
  url?: string
}

export interface Experience {
  title: string
  employmentType: string
  company: string
  isCurrentlyWorking: boolean
  startMonth: string
  startYear: string
  endMonth?: string
  endYear?: string
  location?: string
  locationType?: string
  description: string
  profileHeadline?: string
  jobSource?: string
  skills?: string[]
  media?: string[]
}

export interface Education {
  school: string
  degree: string
  fieldOfStudy: string
  startMonth: string
  startYear: string
  endMonth: string
  endYear: string
  grade?: string
}

export interface OpenSourceContribution {
  name: string
  description: string
  stars: number
  url: string
}

export interface ProfessionalDetails {
  companyName: string
  companyWebsite?: string
  designation: string
  companyEmail?: string
  proofLink?: string
  description?: string
  status: 'pending' | 'approved' | 'rejected'
  submittedAt?: string
  reviewedAt?: string
  reviewedBy?: string
  organizationId?: string
  organizationName?: string
  organizationStatus?: string
}

export interface Organization {
  orgId: string
  name: string
  role: string
  status: string
  createdAt: string
  isOwner: boolean
  isAdmin: boolean
  // MongoDB fields
  slug?: string
  profilePicture?: string
  bannerImage?: string
  about?: string
  location?: string
  industry?: string
  companySize?: string
  foundedYear?: number
}

export interface JobPost {
  _id: string
  postedBy: string
  title: string
  shortDescription: string
  detailedDescription: string
  jobType: 'Full-time' | 'Internship' | 'Freelance' | 'Contract'
  tags: string[]
  salary?: string
  location?: string
  skillsRequired?: string[]
  createdAt: string
  applicants?: string[]
  isActive: boolean
  company?: string
  hashtags?: string[]
  matchPercentage?: number
  commentsEnabled?: boolean
  interviewRounds?: number
  roundDetails?: Array<{
    roundNumber: number
    roundName: string
    description?: string
  }>
  customQuestions?: Array<{
    questionId: string
    question: string
    required: boolean
    type?: 'text' | 'textarea' | 'number'
  }>
}

export interface SocialPost {
  _id: string
  postedBy: string
  content: string
  images?: string[]
  hashtags?: string[]
  likes: string[]
  comments: Comment[]
  reposts: string[]
  createdAt: string
  type: 'social' | 'job'
}

export interface Comment {
  _id: string
  postedBy: string
  content: string
  createdAt: string
  likes: string[]
}

export interface Admin {
  _id: string
  email: string
  permissions: string[]
  createdAt: string
}

export type UserRole = 'user' | 'professional' | 'admin'
export type VerificationStatus = 'pending' | 'approved' | 'rejected'
