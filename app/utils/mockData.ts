/**
 * MOCK DATA FILE
 * 
 * This file contains all mock data for the demo version of FYPHire.
 * 
 * 🔄 TO MAKE BACKEND-READY:
 * 1. Replace imports of this file with API calls
 * 2. Create corresponding API routes in app/api/
 * 3. Connect to your database (MongoDB, PostgreSQL, etc.)
 * 4. Follow the comments marked with "// 🔄 BACKEND:" in component files
 * 
 * Example transformation:
 * BEFORE: import { mockJobs } from '@/utils/mockData'
 * AFTER:  const { data: jobs } = await fetch('/api/jobs')
 */

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Format relative time (e.g., "2 hours ago")
 * 🔄 BACKEND: Keep this utility function, it's useful for frontend
 */
export const timeAgo = (date: Date) => {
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

// ============================================================================
// JOB POSTS
// ============================================================================

/**
 * Mock job postings
 * 🔄 BACKEND: Replace with API call to GET /api/jobs
 * Database schema: See types/user.ts -> JobPost interface
 */
export const mockJobs = [
  {
    id: '1',
    title: 'Senior Frontend Engineer',
    company: 'AquaTech Innovations',
    type: 'Full-time',
    location: 'Remote',
    shortDescription: 'We are seeking a seasoned React developer to build our next-generation water management platform. Focus on performance and clean architecture.',
    skillsRequired: ['React', 'TypeScript', 'Tailwind CSS', 'Redux', 'GraphQL'],
    salary: '$120,000 - $150,000',
    hashtags: ['#react', '#remote', '#senior'],
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    matchPercentage: 95,
    commentsEnabled: true
  },
  {
    id: '2',
    title: 'Product Designer (UX/UI)',
    company: 'Coral Design Studio',
    type: 'Full-time',
    location: 'San Francisco, CA',
    shortDescription: 'Join our team to create beautiful, user-centered experiences. We need someone who can translate complex problems into intuitive designs.',
    skillsRequired: ['Figma', 'User Research', 'Prototyping', 'Design Systems'],
    salary: '$110,000 - $130,000',
    hashtags: ['#design', '#ux', '#product'],
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
    matchPercentage: 87,
    commentsEnabled: false // Example: comments disabled
  },
  {
    id: '3',
    title: 'DevOps Cloud Engineer',
    company: 'Deep Blue Compute',
    type: 'Contract',
    location: 'Austin, TX',
    shortDescription: 'Help us scale our infrastructure using modern cloud technologies. Automation and security are key focuses for this role.',
    skillsRequired: ['AWS', 'Docker', 'Kubernetes', 'Terraform', 'Python'],
    salary: '$130,000 - $160,000',
    hashtags: ['#devops', '#cloud', '#contract'],
    createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8 hours ago
    matchPercentage: 92,
    commentsEnabled: true
  },
  {
    id: '4',
    title: 'Full Stack Developer',
    company: 'StartupXYZ',
    type: 'Full-time',
    location: 'Remote',
    shortDescription: 'Join our fast-growing startup and help build features that millions will use. We value creativity and ownership.',
    skillsRequired: ['Node.js', 'React', 'MongoDB', 'Express', 'TypeScript'],
    salary: '$100,000 - $140,000',
    hashtags: ['#fullstack', '#startup', '#remote'],
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
    matchPercentage: 88,
    commentsEnabled: true
  },
  {
    id: '5',
    title: 'Mobile Developer (React Native)',
    company: 'AppFlow Inc',
    type: 'Full-time',
    location: 'New York, NY',
    shortDescription: 'Build beautiful mobile experiences for iOS and Android. Experience with animations and performance optimization required.',
    skillsRequired: ['React Native', 'JavaScript', 'iOS', 'Android', 'Redux'],
    salary: '$115,000 - $145,000',
    hashtags: ['#mobile', '#reactnative', '#ios'],
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    matchPercentage: 79,
    commentsEnabled: true
  }
]

// ============================================================================
// SOCIAL POSTS
// ============================================================================

/**
 * Mock social posts for the feed
 * 🔄 BACKEND: Replace with API call to GET /api/posts
 * Database schema: Create a Post model with these fields
 */
export const mockSocialPosts = [
  {
    id: 'post-1',
    author: 'Sarah Chen',
    username: 'sarahchen',
    content: 'Just landed my dream job at a startup! 🚀 The interview process was intense but totally worth it. Big thanks to everyone who supported me along the way! #NewJob #CareerGrowth',
    postType: 'post' as const,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    likes: 124,
    comments: 18,
    commentsEnabled: true
  },
  {
    id: 'post-2',
    author: 'Alex Rivera',
    username: 'alexrivera',
    content: 'Hot take: Remote work is the future and companies that don\'t adapt will lose top talent. What do you all think? 💭',
    postType: 'post' as const,
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
    likes: 89,
    comments: 34,
    commentsEnabled: true
  },
  {
    id: 'post-3',
    author: 'Mike Johnson',
    username: 'mikej',
    content: 'Looking for a talented frontend developer for a 3-month gig. React + TypeScript. Remote OK. DM me! 💼',
    postType: 'gig' as const,
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    likes: 45,
    comments: 12,
    commentsEnabled: true
  }
]

// ============================================================================
// CHAT MESSAGES
// ============================================================================

/**
 * Mock chat conversations
 * 🔄 BACKEND: Replace with API call to GET /api/chats
 * Consider using WebSocket for real-time messaging
 */
export const mockChats = [
  {
    id: '1',
    name: 'Sarah Johnson',
    company: 'TechCorp',
    avatar: '👩‍💼',
    lastMessage: 'Thanks for your interest! When can you start?',
    timestamp: new Date(Date.now() - 5 * 60 * 1000),
    unread: 2,
    online: true,
    type: 'recruiter' as const
  },
  {
    id: '2',
    name: 'Mike Chen',
    company: 'DesignLab',
    avatar: '👨‍💻',
    lastMessage: 'I reviewed your portfolio, looks great!',
    timestamp: new Date(Date.now() - 30 * 60 * 1000),
    unread: 0,
    online: true,
    type: 'recruiter' as const
  },
  {
    id: '3',
    name: 'Emma Davis',
    company: 'StartupXYZ',
    avatar: '👩‍🎨',
    lastMessage: 'Can we schedule an interview for next week?',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    unread: 1,
    online: false,
    type: 'recruiter' as const
  }
]

/**
 * Mock chat messages
 * 🔄 BACKEND: Replace with API call to GET /api/chats/:chatId/messages
 */
export const mockMessages: { [key: string]: any[] } = {
  '1': [
    {
      id: '1',
      text: 'Hi! I saw your application for the Senior React Developer position.',
      sender: 'other',
      timestamp: new Date(Date.now() - 60 * 60 * 1000),
      read: true
    },
    {
      id: '2',
      text: 'Hello! Yes, I\'m very interested in the position.',
      sender: 'user',
      timestamp: new Date(Date.now() - 55 * 60 * 1000),
      read: true
    },
    {
      id: '3',
      text: 'Great! Your experience looks perfect for our team. Do you have any questions about the role?',
      sender: 'other',
      timestamp: new Date(Date.now() - 50 * 60 * 1000),
      read: true
    },
    {
      id: '4',
      text: 'Yes, I\'d like to know more about the tech stack and team structure.',
      sender: 'user',
      timestamp: new Date(Date.now() - 45 * 60 * 1000),
      read: true
    },
    {
      id: '5',
      text: 'Thanks for your interest! When can you start?',
      sender: 'other',
      timestamp: new Date(Date.now() - 5 * 60 * 1000),
      read: false
    }
  ]
}

// ============================================================================
// USER APPLICATIONS
// ============================================================================

/**
 * Mock job applications with tracking
 * 🔄 BACKEND: Replace with API call to GET /api/applications
 * Database schema: userId, jobId, status, steps[], appliedDate
 */
export const mockApplications = [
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
  }
]

// ============================================================================
// COMMON DATA
// ============================================================================

/**
 * Common skills for quick-add functionality
 * 🔄 BACKEND: Could be fetched from GET /api/skills/popular
 */
export const commonSkills = [
  'React', 'Node.js', 'TypeScript', 'Python', 'JavaScript', 
  'CSS', 'HTML', 'MongoDB', 'AWS', 'Docker', 'Kubernetes',
  'GraphQL', 'Redux', 'Next.js', 'Vue.js', 'Angular'
]

/**
 * Common hashtags for posts
 * 🔄 BACKEND: Could be fetched from GET /api/hashtags/trending
 */
export const commonHashtags = [
  '#remote', '#startup', '#tech', '#developer', '#frontend', 
  '#backend', '#fullstack', '#internship', '#freelance', '#hiring'
]

/**
 * Job types
 * 🔄 BACKEND: Keep as constant, or fetch from GET /api/job-types
 */
export const jobTypes = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote']

// ============================================================================
// EXPORT ALL
// ============================================================================

export default {
  mockJobs,
  mockSocialPosts,
  mockChats,
  mockMessages,
  mockApplications,
  commonSkills,
  commonHashtags,
  jobTypes,
  timeAgo
}
