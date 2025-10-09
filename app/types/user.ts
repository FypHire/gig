export interface User {
  _id: string
  name: string
  email: string
  bio?: string
  isProfessional: boolean
  professionalDetails?: ProfessionalDetails
  createdAt: string
  profilePicture?: string
  followers?: string[]
  following?: string[]
}

export interface ProfessionalDetails {
  companyName: string
  companyWebsite?: string
  designation: string
  companyEmail?: string
  proofLink?: string
  status: 'pending' | 'approved' | 'rejected'
  submittedAt?: string
  reviewedAt?: string
  reviewedBy?: string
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
