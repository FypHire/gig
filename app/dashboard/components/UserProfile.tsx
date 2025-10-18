'use client'

import React, { useState } from 'react'
import { Edit3, MapPin, Calendar, Link2, ExternalLink, Play, Pause, Code, Star, MessageSquare, Plus } from 'lucide-react'
import SocialPost from './SocialPost'
import JobCard from './JobCard'
import EditProfileModal from './EditProfileModal'
import PostModal from './PostModal'
import ApplicationDetailsPage from './ApplicationDetailsPage'

// Utility function to format time ago
const timeAgo = (date: Date) => {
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

export default function UserProfile() {
  const [activeTab, setActiveTab] = useState('posts')
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isPostModalOpen, setIsPostModalOpen] = useState(false)
  const [isVideoPlaying, setIsVideoPlaying] = useState(false)
  const [selectedApplication, setSelectedApplication] = useState<any>(null)

  const [profile, setProfile] = useState({
    name: 'Alex Rivera',
    username: 'alexrivera',
    email: 'alex.rivera@example.com',
    bio: 'Full-stack developer passionate about creating amazing user experiences. Building the future, one line of code at a time 🚀',
    location: 'San Francisco, CA',
    website: 'https://alexrivera.dev',
    joinedDate: new Date('2023-01-15'),
    profilePicture: '',
    bannerImage: '',
    bioVideoUrl: '',
    skills: ['React', 'TypeScript', 'Node.js', 'Python', 'AWS', 'Docker'],
    projects: [
      {
        name: 'E-Commerce Platform',
        description: 'A full-stack e-commerce solution built with React, Node.js, and MongoDB',
        technologies: 'React, Node.js, MongoDB, Stripe',
        url: 'https://github.com/alexrivera/ecommerce-platform'
      },
      {
        name: 'Task Management App',
        description: 'A collaborative task management application with real-time updates',
        technologies: 'React, Socket.io, Express, PostgreSQL',
        url: 'https://github.com/alexrivera/task-manager'
      }
    ],
    experience: [
      {
        title: 'Senior Frontend Developer',
        company: 'TechCorp',
        duration: '2022 - Present',
        description: 'Leading frontend development for enterprise applications'
      }
    ],
    education: [
      {
        degree: 'Computer Science',
        school: 'Stanford University',
        year: '2020'
      }
    ],
    openSourceContributions: [
      {
        name: 'React Router',
        description: 'Added TypeScript support for new routing features',
        stars: 245,
        url: 'https://github.com/remix-run/react-router'
      },
      {
        name: 'Next.js',
        description: 'Performance optimizations for SSR',
        stars: 89,
        url: 'https://github.com/vercel/next.js'
      }
    ],
    stats: {
      following: 234,
      followers: 1205,
      posts: 89,
      likes: 2341
    }
  })

  // Mock user activity data
  const userPosts = [
    {
      id: 'user-post-1',
      author: profile.name,
      username: profile.username,
      content: 'Just shipped a new feature using React 18 concurrent features! The performance improvements are incredible 🚀 #React #WebDev',
      postType: 'post' as const,
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      likes: 45,
      comments: 12,
    },
    {
      id: 'user-post-2',
      author: profile.name,
      username: profile.username,
      content: 'We\'re expanding our team and looking for talented developers to join us!',
      postType: 'job' as const,
      title: 'Senior React Developer',
      company: 'TechCorp',
      location: 'San Francisco, CA (Remote OK)',
      salary: '$120,000 - $150,000',
      type: 'Full-time',
      description: 'We are looking for a Senior React Developer to join our growing team. You will be responsible for building user-facing features and reusable components.',
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      likes: 23,
      comments: 8,
    }
  ]

  const userLikedPosts = [
    {
      id: 'liked-1',
      author: 'Sarah Chen',
      username: 'sarahchen',
      content: 'The future of web development is here with WebAssembly and modern frameworks!',
      postType: 'post' as const,
      createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
      likes: 156,
      comments: 34,
    }
  ]

  // Mock applications data with detailed feedback
  const userApplications = [
    {
      id: 'app-1',
      jobTitle: 'Senior Frontend Developer',
      company: 'TechCorp',
      appliedDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      status: 'interview_scheduled' as const,
      currentStep: 2,
      totalSteps: 4,
      steps: [
        { 
          name: 'Application Submitted', 
          completed: true, 
          date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
          feedback: 'Your application has been successfully submitted and is under review.',
          notes: 'Make sure to check your email regularly for updates.'
        },
        { 
          name: 'Application Reviewed', 
          completed: true, 
          date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          feedback: 'Great profile! Your experience with React and TypeScript aligns well with our requirements. We\'d like to move forward with a technical interview.',
          interviewer: 'Sarah Johnson, Tech Lead'
        },
        { 
          name: 'Technical Interview', 
          completed: false, 
          date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), 
          scheduled: true,
          interviewer: 'Mike Chen, Senior Engineer',
          notes: 'Prepare for questions on React hooks, state management, and system design. The interview will be 60 minutes via Zoom.'
        },
        { name: 'Final Decision', completed: false, date: null }
      ],
      location: 'San Francisco, CA',
      salary: '$120,000 - $150,000',
      type: 'Full-time',
      jobDescription: 'We are seeking a Senior Frontend Developer to join our dynamic team. You will be responsible for building scalable, performant web applications using modern technologies like React, TypeScript, and Next.js.',
      requirements: [
        '5+ years of experience with React and modern JavaScript',
        'Strong understanding of TypeScript',
        'Experience with state management (Redux, Zustand, etc.)',
        'Proficiency in CSS-in-JS solutions',
        'Experience with testing frameworks (Jest, React Testing Library)'
      ],
      responsibilities: [
        'Build and maintain complex web applications',
        'Collaborate with designers and backend engineers',
        'Write clean, maintainable, and well-tested code',
        'Mentor junior developers',
        'Participate in code reviews and architectural decisions'
      ],
      benefits: [
        'Competitive salary and equity',
        'Health, dental, and vision insurance',
        'Flexible work hours and remote options',
        '401(k) matching',
        'Professional development budget'
      ],
      companyDescription: 'TechCorp is a leading technology company focused on building innovative solutions for modern businesses. We value creativity, collaboration, and continuous learning.'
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
        { 
          name: 'Application Submitted', 
          completed: true, 
          date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
          feedback: 'Application received and under review.'
        },
        { 
          name: 'Phone Screening', 
          completed: true, 
          date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
          feedback: 'Great conversation! Your passion for React and experience with modern web technologies really stood out.',
          interviewer: 'Emma Davis, HR Manager'
        },
        { 
          name: 'Technical Interview', 
          completed: true, 
          date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
          feedback: 'Excellent technical skills! You demonstrated strong problem-solving abilities and deep knowledge of React ecosystem. Your code was clean and well-structured.',
          interviewer: 'Alex Thompson, CTO'
        },
        { 
          name: 'Offer Extended', 
          completed: true, 
          date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          feedback: 'Congratulations! We\'re excited to offer you the React Developer position. Please review the offer letter sent to your email.',
          notes: 'Offer expires in 7 days. Please respond by ' + new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toLocaleDateString()
        }
      ],
      location: 'Remote',
      salary: '$90,000 - $110,000',
      type: 'Full-time',
      jobDescription: 'Join our fast-growing startup as a React Developer. You\'ll work on cutting-edge projects and have the opportunity to make a significant impact on our product.',
      requirements: [
        '3+ years of React development experience',
        'Strong JavaScript/TypeScript skills',
        'Experience with REST APIs and GraphQL',
        'Familiarity with modern build tools',
        'Good communication skills'
      ],
      responsibilities: [
        'Develop new user-facing features',
        'Build reusable components and libraries',
        'Optimize applications for maximum speed',
        'Collaborate with cross-functional teams',
        'Stay up-to-date with emerging technologies'
      ],
      benefits: [
        'Fully remote position',
        'Competitive salary with equity',
        'Unlimited PTO',
        'Home office stipend',
        'Learning and development budget'
      ],
      companyDescription: 'StartupXYZ is revolutionizing the way people work. We\'re a small, agile team building products that matter.'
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
        { 
          name: 'Application Submitted', 
          completed: true, 
          date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
          feedback: 'Thank you for your application.'
        },
        { 
          name: 'Application Reviewed', 
          completed: true, 
          date: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
          feedback: 'We reviewed your application carefully. While your frontend skills are impressive, we\'re looking for someone with more backend experience for this particular role.'
        },
        { 
          name: 'Not Selected', 
          completed: true, 
          date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), 
          rejected: true,
          feedback: 'After careful consideration, we\'ve decided to move forward with other candidates whose experience more closely matches our current needs. We encourage you to apply for future positions that align with your skillset.',
          notes: 'We\'ll keep your resume on file for 6 months and reach out if a better match becomes available.'
        },
        { name: 'Final Decision', completed: false, date: null }
      ],
      location: 'Austin, TX',
      salary: '$100,000 - $130,000',
      type: 'Full-time',
      jobDescription: 'We\'re looking for a Full Stack Engineer to work on our cloud infrastructure platform. This role requires strong backend skills with Node.js, Python, and cloud technologies.',
      requirements: [
        '5+ years of full-stack development',
        'Strong backend experience (Node.js, Python)',
        'Experience with AWS/Azure/GCP',
        'Database design and optimization',
        'Microservices architecture'
      ],
      companyDescription: 'CloudTech provides enterprise cloud solutions to Fortune 500 companies.'
    },
    {
      id: 'app-4',
      jobTitle: 'Frontend Developer Intern',
      company: 'DesignLab',
      appliedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      status: 'under_review' as const,
      currentStep: 1,
      totalSteps: 3,
      steps: [
        { 
          name: 'Application Submitted', 
          completed: true, 
          date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          feedback: 'Your application has been received. We\'re currently reviewing all applications and will get back to you within 2 weeks.'
        },
        { 
          name: 'Under Review', 
          completed: false, 
          date: null, 
          inProgress: true,
          notes: 'Our team is reviewing your portfolio and resume. Hang tight!'
        },
        { name: 'Interview Process', completed: false, date: null }
      ],
      location: 'New York, NY',
      salary: '$25/hour',
      type: 'Internship',
      jobDescription: 'Summer internship opportunity for aspiring frontend developers. Work on real projects and learn from experienced designers and developers.',
      requirements: [
        'Currently pursuing a degree in Computer Science or related field',
        'Basic knowledge of HTML, CSS, JavaScript',
        'Familiarity with React or Vue.js',
        'Portfolio of personal projects',
        'Passion for design and user experience'
      ],
      responsibilities: [
        'Assist in building user interfaces',
        'Collaborate with design team',
        'Write clean, maintainable code',
        'Participate in team meetings and code reviews',
        'Learn and grow your skills'
      ],
      benefits: [
        'Mentorship from senior developers',
        'Flexible hours',
        'Potential for full-time offer',
        'Free lunch and snacks',
        'Access to learning resources'
      ],
      companyDescription: 'DesignLab is a creative agency specializing in digital experiences. We work with startups and established brands to create beautiful, functional products.'
    }
  ]

  const toggleVideo = () => {
    setIsVideoPlaying(!isVideoPlaying)
  }

  const handleSaveProfile = (updatedProfile: any) => {
    setProfile(updatedProfile)
    // Here you would typically save to your backend
    console.log('Saving profile:', updatedProfile)
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'posts':
        return (
          <div className="space-y-6">
            {userPosts.map((post, index) => (
              <div 
                key={post.id} 
                className="transform transition-all duration-300 hover:scale-[1.02] hover:shadow-lg"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <SocialPost post={post} />
              </div>
            ))}
            {userPosts.length === 0 && (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MessageSquare size={32} className="text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                  No posts yet
                </h3>
                <p className="text-text_secondary-light dark:text-text_secondary-dark">
                  Share your thoughts and experiences with the community
                </p>
              </div>
            )}
          </div>
        )
      case 'applications':
        return (
          <div className="space-y-6">
            {userApplications.map((application, index) => (
              <div 
                key={application.id} 
                onClick={() => setSelectedApplication(application)}
                className="border border-border-light/50 dark:border-border-dark/50 rounded-xl p-6 bg-background-light/50 dark:bg-background-dark/50 hover:shadow-lg transition-all duration-300 hover:scale-[1.01] group cursor-pointer"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Application Header */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
                  <div>
                    <h3 className="font-bold text-text_primary-light dark:text-text_primary-dark text-lg">
                      {application.jobTitle}
                    </h3>
                    <p className="text-text_secondary-light dark:text-text_secondary-dark">
                      {application.company} • {application.location} • {application.type}
                    </p>
                    <p className="text-sm text-accent font-medium">{application.salary}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className={`px-3 py-1 rounded-full text-xs font-bold ${application.status === 'accepted' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                      application.status === 'rejected' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' :
                        application.status === 'interview_scheduled' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                          'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                      }`}>
                      {application.status === 'accepted' ? '✅ Accepted' :
                        application.status === 'rejected' ? '❌ Rejected' :
                          application.status === 'interview_scheduled' ? '📅 Interview Scheduled' :
                            '⏳ Under Review'}
                    </div>
                    <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                      Applied {timeAgo(application.appliedDate)}
                    </span>
                  </div>
                </div>

                {/* Progress Steps */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-text_primary-light dark:text-text_primary-dark">
                      Progress
                    </span>
                    <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                      Step {application.currentStep} of {application.totalSteps}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-border-light dark:bg-border-dark rounded-full h-2 mb-3">
                    <div
                      className={`h-2 rounded-full transition-all duration-300 ${application.status === 'accepted' ? 'bg-green-500' :
                        application.status === 'rejected' ? 'bg-red-500' :
                          'bg-primary'
                        }`}
                      style={{ width: `${(application.currentStep / application.totalSteps) * 100}%` }}
                    ></div>
                  </div>

                  {/* Steps Timeline */}
                  <div className="space-y-2">
                    {application.steps.map((step, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div className={`w-4 h-4 rounded-full flex items-center justify-center text-xs ${step.completed ?
                          (step as any).rejected ? 'bg-red-500 text-white' : 'bg-green-500 text-white' :
                          (step as any).inProgress ? 'bg-yellow-500 text-white animate-pulse' :
                            (step as any).scheduled ? 'bg-blue-500 text-white' :
                              'bg-border-light dark:bg-border-dark'
                          }`}>
                          {step.completed ? ((step as any).rejected ? '✕' : '✓') :
                            (step as any).inProgress ? '⋯' :
                              (step as any).scheduled ? '📅' : index + 1}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className={`text-sm ${step.completed || (step as any).inProgress || (step as any).scheduled ?
                              'text-text_primary-light dark:text-text_primary-dark font-medium' :
                              'text-text_secondary-light dark:text-text_secondary-dark'
                              }`}>
                              {step.name}
                            </span>
                            {step.date && (
                              <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                                {(step as any).scheduled ? `Scheduled: ${step.date.toLocaleDateString()}` :
                                  step.date.toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Next Action */}
                {application.status === 'interview_scheduled' && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                    <div className="flex items-center gap-2">
                      <span className="text-blue-600 dark:text-blue-400">📅</span>
                      <span className="text-sm font-medium text-blue-800 dark:text-blue-300">
                        Upcoming Interview
                      </span>
                    </div>
                    <p className="text-sm text-blue-700 dark:text-blue-400 mt-1">
                      Technical Interview scheduled for {application.steps.find(s => s.scheduled)?.date?.toLocaleDateString()}
                    </p>
                  </div>
                )}

                {application.status === 'accepted' && (
                  <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3">
                    <div className="flex items-center gap-2">
                      <span className="text-green-600 dark:text-green-400">🎉</span>
                      <span className="text-sm font-medium text-green-800 dark:text-green-300">
                        Congratulations! Offer Extended
                      </span>
                    </div>
                  </div>
                )}

                {application.status === 'rejected' && (
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                    <div className="flex items-center gap-2">
                      <span className="text-red-600 dark:text-red-400">💔</span>
                      <span className="text-sm font-medium text-red-800 dark:text-red-300">
                        Application Not Selected
                      </span>
                    </div>
                    <p className="text-sm text-red-700 dark:text-red-400 mt-1">
                      Keep applying! Every rejection brings you closer to the right opportunity.
                    </p>
                  </div>
                )}
              </div>
            ))}

            {userApplications.length === 0 && (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📋</div>
                <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                  No Applications Yet
                </h3>
                <p className="text-text_secondary-light dark:text-text_secondary-dark">
                  Start applying to jobs to track your application progress here.
                </p>
              </div>
            )}
          </div>
        )
      case 'portfolio':
        return (
          <div className="p-4 space-y-6">
            {/* Skills */}
            <div>
              <h3 className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark mb-4">Skills & Expertise</h3>
              <div className="flex flex-wrap gap-3">
                {profile.skills.map((skill, index) => (
                  <span 
                    key={skill} 
                    className="px-3 py-2 bg-gradient-to-r from-primary/20 to-primary/10 text-primary text-sm font-semibold rounded-full border border-primary/20 hover:from-primary/30 hover:to-primary/20 hover:scale-105 transition-all duration-300 cursor-pointer shadow-sm hover:shadow-md"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    {skill}
                  </span>
                ))}
                {profile.skills.length === 0 && (
                  <div className="w-full text-center py-8 text-text_secondary-light dark:text-text_secondary-dark">
                    <div className="text-4xl mb-2">🎯</div>
                    <p>No skills added yet</p>
                  </div>
                )}
              </div>
            </div>

            {/* Projects */}
            <div>
              <h3 className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark mb-4">Projects</h3>
              <div className="space-y-4">
                {(profile.projects || []).map((project: any, index: number) => (
                  <div key={index} className="p-4 bg-background-light dark:bg-background-dark rounded-xl border border-border-light/50 dark:border-border-dark/50 hover:shadow-lg transition-all duration-200 group">
                    <div className="space-y-2">
                      <h4 className="font-semibold text-text_primary-light dark:text-text_primary-dark text-lg">{project.name}</h4>
                      <p className="text-sm text-text_primary-light dark:text-text_primary-dark">{project.description}</p>
                      {project.technologies && (
                        <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                          <span className="font-medium">Technologies:</span> {project.technologies}
                        </p>
                      )}
                      {project.url && (
                        <a 
                          href={project.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-primary hover:text-primary/80 transition-colors text-sm font-medium"
                        >
                          View Project →
                        </a>
                      )}
                    </div>
                  </div>
                ))}
                {(profile.projects || []).length === 0 && (
                  <div className="w-full text-center py-8 text-text_secondary-light dark:text-text_secondary-dark">
                    <div className="text-4xl mb-2">🚀</div>
                    <p>No projects added yet</p>
                  </div>
                )}
              </div>
            </div>

            {/* Experience */}
            <div>
              <h3 className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark mb-6 flex items-center gap-2">
                <div className="w-6 h-6 bg-primary/10 rounded-lg flex items-center justify-center">
                  <span className="text-primary text-sm font-bold">💼</span>
                </div>
                Professional Experience
              </h3>
              <div className="space-y-4">
                {profile.experience.map((exp, index) => (
                  <div key={index} className="p-6 bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl border border-border-light/20 dark:border-border-dark/20 hover:shadow-lg transition-all duration-300 group">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-accent/20 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform duration-300">
                        <span className="text-primary text-lg font-bold">💼</span>
                      </div>
                      <div className="flex-1">
                        <h4 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark mb-1">{exp.title}</h4>
                        <div className="flex items-center gap-2 mb-3">
                          <span className="text-accent font-semibold text-sm">{exp.company}</span>
                          <span className="text-text_secondary-light dark:text-text_secondary-dark">•</span>
                          <span className="text-text_secondary-light dark:text-text_secondary-dark text-sm">{exp.duration}</span>
                        </div>
                        <p className="text-text_primary-light dark:text-text_primary-dark leading-relaxed">{exp.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
                {profile.experience.length === 0 && (
                  <div className="w-full text-center py-12 text-text_secondary-light dark:text-text_secondary-dark">
                    <div className="text-4xl mb-2">💼</div>
                    <p>No experience added yet</p>
                  </div>
                )}
              </div>
            </div>

            {/* Education */}
            <div>
              <h3 className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark mb-6 flex items-center gap-2">
                <div className="w-6 h-6 bg-accent/10 rounded-lg flex items-center justify-center">
                  <span className="text-accent text-sm font-bold">🎓</span>
                </div>
                Education
              </h3>
              <div className="space-y-4">
                {profile.education.map((edu, index) => (
                  <div key={index} className="p-6 bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl border border-border-light/20 dark:border-border-dark/20 hover:shadow-lg transition-all duration-300 group">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-accent/20 to-accent/10 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform duration-300">
                        <span className="text-accent text-lg font-bold">🎓</span>
                      </div>
                      <div className="flex-1">
                        <h4 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark mb-1">{edu.degree}</h4>
                        <div className="flex items-center gap-2">
                          <span className="text-accent font-semibold text-sm">{edu.school}</span>
                          <span className="text-text_secondary-light dark:text-text_secondary-dark">•</span>
                          <span className="text-text_secondary-light dark:text-text_secondary-dark text-sm">{edu.year}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {profile.education.length === 0 && (
                  <div className="w-full text-center py-12 text-text_secondary-light dark:text-text_secondary-dark">
                    <div className="text-4xl mb-2">🎓</div>
                    <p>No education added yet</p>
                  </div>
                )}
              </div>
            </div>

            {/* Open Source Contributions */}
            <div>
              <h3 className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark mb-6 flex items-center gap-2">
                <div className="w-6 h-6 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Code size={16} className="text-primary" />
                </div>
                Open Source Contributions
              </h3>
              <div className="space-y-4">
                {profile.openSourceContributions.map((contrib, index) => (
                  <div key={index} className="p-6 bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl border border-border-light/20 dark:border-border-dark/20 hover:shadow-lg transition-all duration-300 group">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-accent/20 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform duration-300">
                        <Code size={20} className="text-primary" />
                      </div>
                      <div className="flex-1">
                        <h4 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">{contrib.name}</h4>
                        <p className="text-text_primary-light dark:text-text_primary-dark mb-4 leading-relaxed">{contrib.description}</p>
                        <div className="flex items-center gap-6">
                          <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 rounded-full">
                            <Star size={14} className="text-primary" />
                            <span className="text-primary font-semibold text-sm">{contrib.stars} stars</span>
                          </div>
                          <a
                            href={contrib.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary/20 to-primary/10 text-primary rounded-lg hover:from-primary/30 hover:to-primary/20 transition-all duration-200 font-semibold text-sm border border-primary/20 hover:scale-105"
                          >
                            <ExternalLink size={14} />
                            View on GitHub
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {profile.openSourceContributions.length === 0 && (
                  <div className="w-full text-center py-12 text-text_secondary-light dark:text-text_secondary-dark">
                    <div className="text-4xl mb-2">💻</div>
                    <p>No open source contributions yet</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )
      default:
        return null
    }
  }

  // Show application details if one is selected
  if (selectedApplication) {
    return (
      <ApplicationDetailsPage
        application={selectedApplication}
        onBack={() => setSelectedApplication(null)}
      />
    )
  }

  return (
    <div className="w-full max-w-6xl mx-auto">
      {/* Profile Banner */}
      <div className="relative group">
        {/* Banner Image */}
        <div className="h-48 md:h-64 bg-gradient-to-br from-primary/30 via-accent/20 to-primary/40 rounded-t-xl overflow-hidden relative">
          {profile.bannerImage ? (
            <img src={profile.bannerImage} alt="Banner" className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/40 via-accent/30 to-primary/50 flex items-center justify-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse"></div>
              <div className="text-6xl opacity-60 animate-bounce">🌊</div>
              <div className="absolute top-4 right-4 w-20 h-20 bg-white/10 rounded-full blur-xl animate-pulse"></div>
              <div className="absolute bottom-4 left-4 w-16 h-16 bg-accent/20 rounded-full blur-lg animate-pulse delay-1000"></div>
            </div>
          )}
          {/* Overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent"></div>
          
          {/* Edit Banner Button */}
          <button
            onClick={() => setIsEditModalOpen(true)}
            className="absolute top-4 right-4 p-2 bg-white/10 dark:bg-black/20 backdrop-blur-md text-white rounded-lg hover:bg-white/20 dark:hover:bg-black/30 transition-all duration-300 border border-white/20 hover:border-white/30 shadow-lg hover:shadow-xl"
            title="Edit Banner"
          >
            <Edit3 size={18} />
          </button>
        </div>

        {/* Bio Video Overlay */}
        {profile.bioVideoUrl && (
          <div className="absolute top-4 left-4">
            <button
              onClick={toggleVideo}
              className="w-12 h-12 bg-black/70 rounded-full flex items-center justify-center text-white hover:bg-black/80 transition-colors"
            >
              {isVideoPlaying ? <Pause size={20} /> : <Play size={20} />}
            </button>
          </div>
        )}

        {/* Profile Info Overlay */}
        <div className="absolute -bottom-16 left-4 md:left-6">
          <div className="relative group">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-surface-light dark:border-surface-dark overflow-hidden bg-gradient-to-br from-primary to-accent shadow-2xl transition-all duration-300 group-hover:scale-105 group-hover:shadow-primary/25">
              {profile.profilePicture ? (
                <img src={profile.profilePicture} alt="Profile" className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white text-2xl md:text-3xl font-bold bg-gradient-to-br from-primary to-accent">
                  {profile.name[0]}
                </div>
              )}
            </div>
            {/* Online status indicator */}
            <div className="absolute -bottom-1 -right-1 w-6 h-6 md:w-8 md:h-8 bg-accent rounded-full border-4 border-surface-light dark:border-surface-dark flex items-center justify-center">
              <div className="w-3 h-3 md:w-4 md:h-4 bg-white rounded-full animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Content */}
      <div className="bg-surface-light dark:bg-surface-dark rounded-b-xl border-x border-b border-border-light/50 dark:border-border-dark/50">
        {/* Profile Header */}
        <div className="pt-20 pb-6 px-4 md:px-6 border-b border-border-light/50 dark:border-border-dark/50">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center justify-between gap-3 mb-2">
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl md:text-3xl font-bold text-text_primary-light dark:text-text_primary-dark bg-gradient-to-r from-text_primary-light to-primary dark:from-text_primary-dark dark:to-primary bg-clip-text text-transparent">
                    {profile.name}
                  </h1>
                  <div className="px-2 py-1 bg-accent/20 text-accent text-xs font-semibold rounded-full border border-accent/30">
                    Verified
                  </div>
                </div>
                <button
                  onClick={() => setIsEditModalOpen(true)}
                  className="px-4 py-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg text-sm font-medium transition-all duration-300 flex items-center gap-2 border border-primary/20 hover:border-primary/30"
                >
                  <Edit3 size={16} />
                  Edit Profile
                </button>
              </div>
              <p className="text-text_secondary-light dark:text-text_secondary-dark text-lg mb-4">
                @{profile.username}
              </p>

              <p className="text-text_primary-light dark:text-text_primary-dark mt-3 leading-relaxed text-base mb-4">
                {profile.bio}
              </p>

              <div className="flex flex-wrap items-center gap-6 mt-4 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                <div className="flex items-center gap-2 hover:text-primary transition-colors duration-200 cursor-pointer group">
                  <div className="p-1.5 bg-surface-light dark:bg-surface-dark rounded-lg group-hover:bg-primary/10 transition-colors duration-200">
                    <MapPin size={16} className="group-hover:text-primary transition-colors duration-200" />
                  </div>
                  <span className="font-medium">{profile.location}</span>
                </div>
                <div className="flex items-center gap-2 hover:text-primary transition-colors duration-200 cursor-pointer group">
                  <div className="p-1.5 bg-surface-light dark:bg-surface-dark rounded-lg group-hover:bg-primary/10 transition-colors duration-200">
                    <Link2 size={16} className="group-hover:text-primary transition-colors duration-200" />
                  </div>
                  <a href={profile.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-medium">
                    {profile.website?.replace('https://', '')}
                  </a>
                </div>
                <div className="flex items-center gap-2 hover:text-primary transition-colors duration-200 cursor-pointer group">
                  <div className="p-1.5 bg-surface-light dark:bg-surface-dark rounded-lg group-hover:bg-primary/10 transition-colors duration-200">
                    <Calendar size={16} className="group-hover:text-primary transition-colors duration-200" />
                  </div>
                  <span className="font-medium">Joined {profile.joinedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
                </div>
              </div>

              <div className="flex items-center justify-between mt-6">
                <div className="flex gap-8 text-sm">
                  <div className="flex items-center gap-2 hover:scale-105 transition-transform duration-200 cursor-pointer group">
                    <span className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark group-hover:text-primary transition-colors duration-200">
                      {profile.stats.following}
                    </span>
                    <span className="text-text_secondary-light dark:text-text_secondary-dark font-medium">Following</span>
                  </div>
                  <div className="flex items-center gap-2 hover:scale-105 transition-transform duration-200 cursor-pointer group">
                    <span className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark group-hover:text-primary transition-colors duration-200">
                      {profile.stats.followers}
                    </span>
                    <span className="text-text_secondary-light dark:text-text_secondary-dark font-medium">Followers</span>
                  </div>
                </div>
                <button
                  onClick={() => setIsPostModalOpen(true)}
                  className="px-6 py-3 bg-gradient-to-r from-primary to-primary/90 text-black rounded-xl hover:from-primary/90 hover:to-primary transition-all duration-200 font-semibold shadow-lg hover:shadow-xl hover:scale-105 flex items-center gap-2"
                >
                  <Plus size={18} />
                  Post
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-border-light/50 dark:border-border-dark/50 bg-background-light/50 dark:bg-background-dark/50">
          {[
            { id: 'posts', label: 'Posts', count: profile.stats.posts },
            { id: 'applications', label: 'Applications', count: userApplications.length },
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
              {activeTab !== tab.id && (
                <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-8"></div>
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

      {/* Edit Profile Modal */}
      <EditProfileModal
        profile={profile}
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSave={handleSaveProfile}
      />

      {/* Post Modal */}
      <PostModal
        isOpen={isPostModalOpen}
        onClose={() => setIsPostModalOpen(false)}
        onPost={(newPost) => {
          // Add the new post to the user's posts
          setProfile(prev => ({
            ...prev,
            stats: {
              ...prev.stats,
              posts: prev.stats.posts + 1
            }
          }))
          // You would typically add the post to the posts array here
          console.log('New post created:', newPost)
        }}
      />
    </div>
  )
}
