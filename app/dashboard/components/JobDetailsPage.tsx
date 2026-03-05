'use client'

import React, { useState, useEffect } from 'react'
import { ArrowLeft, MapPin, Briefcase, DollarSign, Clock, MessageSquare, Heart, Share, Bookmark, User, Send, Loader2 } from 'lucide-react'
import { JobPost } from '../../types/user'
import { jobApi, postsApi, ApiError } from '../../utils/api'
import { useUserStore as useUser } from '../../stores/userStore'
import JobApplicationModal from './JobApplicationModal'

interface JobDetailsPageProps {
  job: JobPost
  onBack: () => void
}

interface Reply {
  id: string
  author: string
  authorEmail: string
  content: string
  createdAt: string
  likes: number
  replies?: Reply[]
}

interface Comment {
  id: string
  author: string
  authorEmail: string
  content: string
  createdAt: string
  likes: number
  replies: Reply[]
}

// Note: Comments will be loaded from the job data via API

export default function JobDetailsPage({ job, onBack }: JobDetailsPageProps) {
  const { user } = useUser()
  const [newComment, setNewComment] = useState('')
  const [comments, setComments] = useState<Comment[]>([])
  const [isSubmittingComment, setIsSubmittingComment] = useState(false)
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyText, setReplyText] = useState('')
  const [isSubmittingReply, setIsSubmittingReply] = useState(false)
  const [loading, setLoading] = useState(true)
  const [isApplicationModalOpen, setIsApplicationModalOpen] = useState(false)
  const [hasApplied, setHasApplied] = useState(false)
  const [applicationStatus, setApplicationStatus] = useState<string | null>(null)
  const [likedComments, setLikedComments] = useState<Set<string>>(new Set())
  const [likingCommentId, setLikingCommentId] = useState<string | null>(null)

  // Load comments and check application status when component mounts
  useEffect(() => {
    // RESET comments immediately when job._id changes so we don't show old data
    setComments([])
    setLikedComments(new Set())
    setLoading(true)

    const loadData = async () => {
      try {
        // Load comments from API
        try {
          const commentsResponse = await fetch(`/api/jobs/${job._id}/comments`)
          const commentsData = await commentsResponse.json()
          
          if (commentsData.success) {
            // Format comments to match the Comment interface (replies are already included from API)
            const formattedComments = commentsData.comments.map((comment: any) => ({
              id: comment.id || comment._id?.toString() || comment._id,
              author: comment.author || comment.postedBy?.name || 'Unknown',
              authorEmail: comment.authorEmail || comment.postedBy?.email || '',
              content: comment.content,
              createdAt: comment.createdAt,
              likes: comment.likeCount || 0,
              replies: (comment.replies || []).map((reply: any) => ({
                id: reply.id || reply._id?.toString() || reply._id,
                author: reply.author || 'Unknown',
                authorEmail: reply.authorEmail || '',
                content: reply.content,
                createdAt: reply.createdAt,
                likes: reply.likes || 0
              }))
            }))
            
            setComments(formattedComments)
            
            // Load like status for all comments and replies if user is logged in
            if (user) {
              const likedSet = new Set<string>()
              
              // Check like status for all comments and replies
              const likeChecks = []
              
              for (const comment of formattedComments) {
                likeChecks.push(
                  fetch(`/api/jobs/${job._id}/comments/${comment.id}/like?userId=${user._id}`)
                    .then(res => res.json())
                    .then(data => {
                      if (data.success && data.isLiked) {
                        likedSet.add(comment.id)
                      }
                    })
                    .catch(() => {}) // Silently fail for individual like checks
                )
                
                // Check like status for replies
                for (const reply of comment.replies || []) {
                  likeChecks.push(
                    fetch(`/api/jobs/${job._id}/comments/${reply.id}/like?userId=${user._id}`)
                      .then(res => res.json())
                      .then(data => {
                        if (data.success && data.isLiked) {
                          likedSet.add(reply.id)
                        }
                      })
                      .catch(() => {}) // Silently fail for individual like checks
                  )
                }
              }
              
              // Wait for all like checks to complete
              await Promise.all(likeChecks)
              setLikedComments(likedSet)
            }
          }
        } catch (error) {
          console.error('Error loading comments:', error)
          setComments([])
        }
        
        // Check if user has already applied to this job (only if they're not the job poster)
        if (user && user._id !== job.postedBy) {
          try {
            const response = await jobApi.checkApplicationStatus(job._id, user._id)
            setHasApplied(response.hasApplied)
            setApplicationStatus(response.applicationStatus || null)
          } catch (error) {
            console.error('Error checking application status:', error)
          }
        }
      } catch (error) {
        console.error('Error loading data:', error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [job._id, user])

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getTimeAgo = (dateString: string) => {
    const now = new Date()
    const posted = new Date(dateString)
    const diffInHours = Math.floor((now.getTime() - posted.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 1) return 'Just now'
    if (diffInHours < 24) return `${diffInHours} hours ago`
    const diffInDays = Math.floor(diffInHours / 24)
    return `${diffInDays} days ago`
  }

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim() || !user) return

    setIsSubmittingComment(true)
    
    try {
      // Save comment to API
      const response = await fetch(`/api/jobs/${job._id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userId: user._id, 
          content: newComment.trim() 
        })
      })
      
      const data = await response.json()
      
      if (data.success && data.data) {
        // Format the new comment to match the Comment interface
        const newCommentData = {
          id: data.data.id || data.data._id?.toString() || data.data._id,
          author: data.data.author || data.data.postedBy?.name || user.name,
          authorEmail: data.data.authorEmail || data.data.postedBy?.email || user.email,
          content: data.data.content,
          createdAt: data.data.createdAt,
          likes: data.data.likeCount || 0,
          replies: []
        }
        
        setComments([newCommentData, ...comments])
        setNewComment('')
      } else {
        console.error('Failed to post comment:', data.error)
      }
    } catch (error) {
      console.error('Error submitting comment:', error)
    } finally {
      setIsSubmittingComment(false)
    }
  }

  const handleSubmitReply = async (commentId: string) => {
    if (!replyText.trim() || !user) return

    setIsSubmittingReply(true)
    
    try {
      // Save reply to API
      const response = await fetch(`/api/jobs/${job._id}/comments/${commentId}/replies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userId: user._id, 
          content: replyText.trim() 
        })
      })
      
      const data = await response.json()
      
      if (data.success && data.data) {
        // Format the reply to match the Reply interface
        const newReply = {
          id: data.data.id || data.data._id?.toString() || data.data._id,
          author: data.data.author || data.data.postedBy?.name || user.name,
          authorEmail: data.data.authorEmail || data.data.postedBy?.email || user.email,
          content: data.data.content,
          createdAt: data.data.createdAt,
          likes: data.data.likeCount || 0
        }
        
        // Check if reply already exists to prevent duplicates
        const existingComment = comments.find(c => c.id === commentId)
        if (existingComment) {
          // Check if this reply ID already exists in the replies array
          const replyExists = existingComment.replies?.some(r => r.id === newReply.id)
          if (replyExists) {
            return
          }
        }
        
        setComments(comments.map(comment => {
          if (comment.id === commentId) {
            // Ensure we don't add duplicates
            const existingReplyIds = new Set(comment.replies?.map(r => r.id) || [])
            if (!existingReplyIds.has(newReply.id)) {
              return { ...comment, replies: [...(comment.replies || []), newReply] }
            } else {
              return comment
            }
          }
          return comment
        }))
        
        setReplyText('')
        setReplyingTo(null)
      } else {
        console.error('Failed to post reply:', data.error)
      }
    } catch (error) {
      console.error('Error submitting reply:', error)
    } finally {
      setIsSubmittingReply(false)
    }
  }

  const handleReplyClick = (commentId: string) => {
    setReplyingTo(replyingTo === commentId ? null : commentId)
    setReplyText('')
  }

  const handleLikeComment = async (commentId: string) => {
    if (!user || likingCommentId === commentId) return

    setLikingCommentId(commentId)
    
    try {
      const response = await fetch(`/api/jobs/${job._id}/comments/${commentId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user._id })
      })
      
      const data = await response.json()
      
      if (data.success) {
        // Update the liked state
        const newLikedComments = new Set(likedComments)
        if (data.isLiked) {
          newLikedComments.add(commentId)
        } else {
          newLikedComments.delete(commentId)
        }
        setLikedComments(newLikedComments)
        
        // Update the like count in the comments state
        setComments(comments.map(comment => 
          comment.id === commentId 
            ? { ...comment, likes: data.likeCount }
            : comment
        ))
      }
    } catch (error) {
      console.error('Error liking comment:', error)
    } finally {
      setLikingCommentId(null)
    }
  }

  const handleLikeReply = async (commentId: string, replyId: string) => {
    if (!user || likingCommentId === replyId) return

    setLikingCommentId(replyId)
    
    try {
      const response = await fetch(`/api/jobs/${job._id}/comments/${replyId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user._id })
      })
      
      const data = await response.json()
      
      if (data.success) {
        // Update the liked state
        const newLikedComments = new Set(likedComments)
        if (data.isLiked) {
          newLikedComments.add(replyId)
        } else {
          newLikedComments.delete(replyId)
        }
        setLikedComments(newLikedComments)
        
        // Update the like count in the comments state
        setComments(comments.map(comment => 
          comment.id === commentId 
            ? { 
                ...comment, 
                replies: comment.replies.map(reply => 
                  reply.id === replyId 
                    ? { ...reply, likes: data.likeCount }
                    : reply
                )
              }
            : comment
        ))
      }
    } catch (error) {
      console.error('Error liking reply:', error)
    } finally {
      setLikingCommentId(null)
    }
  }

  const handleSubmitReplyToReply = async (commentId: string, replyId: string) => {
    if (!replyText.trim() || !user) return

    setIsSubmittingReply(true)
    
    try {
      // For nested replies, we'll reply to the parent comment (not the reply itself)
      // This keeps the structure flat in the database
      const response = await fetch(`/api/jobs/${job._id}/comments/${commentId}/replies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userId: user._id, 
          content: replyText.trim() 
        })
      })
      
      const data = await response.json()
      
      if (data.success && data.data) {
        // Format the reply to match the Reply interface
        const newReply = {
          id: data.data.id || data.data._id?.toString() || data.data._id,
          author: data.data.author || data.data.postedBy?.name || user.name,
          authorEmail: data.data.authorEmail || data.data.postedBy?.email || user.email,
          content: data.data.content,
          createdAt: data.data.createdAt,
          likes: data.data.likeCount || 0
        }
        
        // Add the reply to the comment's replies list
        setComments(comments.map(comment => 
          comment.id === commentId 
            ? { ...comment, replies: [...(comment.replies || []), newReply] }
            : comment
        ))
        
        setReplyText('')
        setReplyingTo(null)
      } else {
        console.error('Failed to post reply:', data.error)
      }
    } catch (error) {
      console.error('Error submitting nested reply:', error)
    } finally {
      setIsSubmittingReply(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background-light via-background-light/80 to-background-light/60 dark:from-background-dark dark:via-background-dark/80 dark:to-background-dark/60">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-4 py-2 text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark hover:bg-surface-light dark:hover:bg-surface-dark rounded-lg transition-all duration-200 group mb-6"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform duration-200" />
            <span className="font-medium">Back to Feed</span>
          </button>
          
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-primary/20 to-primary/10 rounded-2xl flex items-center justify-center shadow-lg">
              <span className="text-primary font-bold text-2xl">
                {job.title.charAt(0)}
              </span>
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">
                {job.title}
              </h1>
              <div className="flex items-center gap-2 text-text_secondary-light dark:text-text_secondary-dark">
                <Clock size={16} />
                <span>Posted {getTimeAgo(job.createdAt)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Job Details Card */}
        <div className="bg-surface-light dark:bg-surface-dark rounded-2xl shadow-2xl border border-border-light/30 dark:border-border-dark/30 p-8 mb-8 backdrop-blur-sm">
          {/* Job Info */}
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-text_primary-light dark:text-text_primary-dark mb-4">
              Job Description
            </h2>
            <p className="text-text_secondary-light dark:text-text_secondary-dark leading-relaxed">
              {job.detailedDescription}
            </p>
          </div>

          {/* Job Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <MapPin className="text-blue-600 dark:text-accent-dark" size={20} />
                <div>
                  <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Location</p>
                  <p className="font-medium text-text_primary-light dark:text-text_primary-dark">
                    {job.location || 'Not specified'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Briefcase className="text-blue-600 dark:text-accent-dark" size={20} />
                <div>
                  <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Job Type</p>
                  <p className="font-medium text-text_primary-light dark:text-text_primary-dark">
                    {job.jobType}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {job.salary && (
                <div className="flex items-center gap-3">
                  <DollarSign className="text-green-600 dark:text-accent-dark" size={20} />
                  <div>
                    <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Salary</p>
                    <p className="font-medium text-text_primary-light dark:text-text_primary-dark">
                      {job.salary}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3">
                <Clock className="text-blue-600 dark:text-accent-dark" size={20} />
                <div>
                  <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Posted</p>
                  <p className="font-medium text-text_primary-light dark:text-text_primary-dark">
                    {formatDate(job.createdAt)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Job Description */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-4">
              Job Description
            </h3>
            <div className="space-y-3">
              {job.detailedDescription ? (
                <div className="text-text_secondary-light dark:text-text_secondary-dark leading-relaxed">
                  {job.detailedDescription.split('\n').map((line, index) => (
                    <div key={index} className="mb-2">
                      {line.trim()}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-text_secondary-light dark:text-text_secondary-dark leading-relaxed">
                    We are looking for a talented {job.title} to join our dynamic team. This is an exciting opportunity to work on cutting-edge projects and make a real impact in the tech industry.
                  </p>
                  
                  <div className="space-y-2">
                    <h4 className="font-medium text-text_primary-light dark:text-text_primary-dark">Key Responsibilities:</h4>
                    <ul className="space-y-1 ml-4">
                      <li className="flex items-start gap-2 text-text_secondary-light dark:text-text_secondary-dark">
                        <span className="text-blue-600 dark:text-accent-dark mt-1">•</span>
                        <span>Designing and implementing scalable software solutions</span>
                      </li>
                      <li className="flex items-start gap-2 text-text_secondary-light dark:text-text_secondary-dark">
                        <span className="text-blue-600 dark:text-accent-dark mt-1">•</span>
                        <span>Collaborating with cross-functional teams</span>
                      </li>
                      <li className="flex items-start gap-2 text-text_secondary-light dark:text-text_secondary-dark">
                        <span className="text-blue-600 dark:text-accent-dark mt-1">•</span>
                        <span>Writing clean, maintainable code</span>
                      </li>
                      <li className="flex items-start gap-2 text-text_secondary-light dark:text-text_secondary-dark">
                        <span className="text-blue-600 dark:text-accent-dark mt-1">•</span>
                        <span>Participating in code reviews and technical discussions</span>
                      </li>
                      <li className="flex items-start gap-2 text-text_secondary-light dark:text-text_secondary-dark">
                        <span className="text-blue-600 dark:text-accent-dark mt-1">•</span>
                        <span>Staying up-to-date with the latest technologies and best practices</span>
                      </li>
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-medium text-text_primary-light dark:text-text_primary-dark">What We Offer:</h4>
                    <ul className="space-y-1 ml-4">
                      <li className="flex items-start gap-2 text-text_secondary-light dark:text-text_secondary-dark">
                        <span className="text-blue-600 dark:text-accent-dark mt-1">•</span>
                        <span>Competitive salary and benefits package</span>
                      </li>
                      <li className="flex items-start gap-2 text-text_secondary-light dark:text-text_secondary-dark">
                        <span className="text-blue-600 dark:text-accent-dark mt-1">•</span>
                        <span>Flexible working arrangements</span>
                      </li>
                      <li className="flex items-start gap-2 text-text_secondary-light dark:text-text_secondary-dark">
                        <span className="text-blue-600 dark:text-accent-dark mt-1">•</span>
                        <span>Opportunities for professional growth and development</span>
                      </li>
                      <li className="flex items-start gap-2 text-text_secondary-light dark:text-text_secondary-dark">
                        <span className="text-blue-600 dark:text-accent-dark mt-1">•</span>
                        <span>Collaborative and innovative work environment</span>
                      </li>
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Skills Required */}
          {job.skillsRequired && job.skillsRequired.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-3">
                Required Skills
              </h3>
              <div className="flex flex-wrap gap-2">
                {job.skillsRequired.map((skill, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-purple-100 dark:bg-primary/10 text-purple-700 dark:text-primary text-sm rounded-full border border-purple-200 dark:border-primary/20"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          {job.tags && job.tags.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-3">
                Tags
              </h3>
              <div className="flex flex-wrap gap-2">
                {job.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-100 dark:bg-accent-dark/10 text-blue-700 dark:text-accent-dark text-sm rounded-full border border-blue-200 dark:border-accent-dark/20"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4 pt-8 mt-8">
            {!user ? (
              <button 
                onClick={() => window.location.href = '/'}
                className="flex-1 bg-gradient-to-r from-primary to-primary/90 text-black px-8 py-4 rounded-xl hover:from-primary/90 hover:to-primary hover:bg-primary transition-all duration-200 font-semibold flex items-center justify-center gap-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                <Send size={20} />
                Login to Apply
              </button>
            ) : user._id === job.postedBy ? (
              <button 
                disabled
                className="flex-1 bg-gradient-to-r from-gray-400 to-gray-500 text-white px-8 py-4 rounded-xl cursor-not-allowed font-semibold flex items-center justify-center gap-3 shadow-lg"
              >
                <Send size={20} />
                Your Job Post
              </button>
            ) : hasApplied ? (
              <button 
                disabled
                className="flex-1 bg-gradient-to-r from-gray-400 to-gray-500 text-white px-8 py-4 rounded-xl cursor-not-allowed font-semibold flex items-center justify-center gap-3 shadow-lg"
              >
                <Send size={20} />
                Already Applied
              </button>
            ) : (
            <button 
              onClick={() => setIsApplicationModalOpen(true)}
              className="flex-1 bg-gradient-to-r from-primary to-primary/90 text-black px-8 py-4 rounded-xl hover:from-primary/90 hover:to-primary hover:bg-primary transition-all duration-200 font-semibold flex items-center justify-center gap-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              <Send size={20} />
              Apply Now
            </button>
            )}
            <button className="px-6 py-4 border-2 border-border-light dark:border-border-dark text-text_primary-light dark:text-text_primary-dark rounded-xl hover:bg-surface-light dark:hover:bg-surface-dark hover:border-primary/30 transition-all duration-200 flex items-center gap-2 font-medium">
              <Bookmark size={18} />
              Save
            </button>
            <button className="px-6 py-4 border-2 border-border-light dark:border-border-dark text-text_primary-light dark:text-text_primary-dark rounded-xl hover:bg-surface-light dark:hover:bg-surface-dark hover:border-primary/30 transition-all duration-200 flex items-center gap-2 font-medium">
              <Share size={18} />
              Share
            </button>
          </div>
        </div>

        {/* Comments Section */}
        <div className="bg-surface-light dark:bg-surface-dark rounded-2xl shadow-2xl border border-border-light/30 dark:border-border-dark/30 p-8 backdrop-blur-sm">
          <h2 className="text-xl font-semibold text-text_primary-light dark:text-text_primary-dark mb-6">
            Comments ({comments.length})
          </h2>

          {/* Comment Form */}
          {!user ? (
            <div className="mb-8 p-6 bg-gradient-to-r from-primary/10 to-primary/5 rounded-xl border border-primary/20">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg">
                  <User className="text-primary" size={22} />
                </div>
                <div className="flex-1">
                  <p className="text-text_primary-light dark:text-text_primary-dark font-medium mb-2">
                    Want to share your thoughts?
                  </p>
                  <p className="text-text_secondary-light dark:text-text_secondary-dark text-sm mb-4">
                    Login to comment on this job and engage with the community.
                  </p>
                  <button
                    onClick={() => window.location.href = '/'}
                    className="px-6 py-3 bg-gradient-to-r from-primary to-primary/90 text-black rounded-xl hover:from-primary/90 hover:to-primary hover:bg-primary transition-all duration-200 font-semibold flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                  >
                    <Send size={18} />
                    Login to Comment
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmitComment} className="mb-8">
              <div className="flex gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg">
                  <User className="text-primary" size={22} />
                </div>
                <div className="flex-1">
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Share your thoughts about this job..."
                    className="w-full px-4 py-4 rounded-xl border-2 border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200 resize-none shadow-sm"
                    rows={3}
                  />
                  <div className="flex justify-end mt-4">
                    <button
                      type="submit"
                      disabled={!newComment.trim() || isSubmittingComment}
                      className="px-6 py-3 bg-gradient-to-r from-primary to-primary/90 text-black rounded-xl hover:from-primary/90 hover:to-primary hover:bg-primary disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-semibold flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                    >
                      {isSubmittingComment ? (
                        <>
                          <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                          Posting...
                        </>
                      ) : (
                        <>
                          <Send size={18} />
                          Post Comment
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          )}

          {/* Comments List */}
          <div className="space-y-6">
            {comments.map((comment, index) => (
              <div key={comment.id}>
                {/* Horizontal line between comment threads */}
                {index > 0 && (
                  <hr className="border-border-light dark:border-border-dark mb-6" />
                )}
                
                <div className="space-y-4">
                  {/* Main Comment */}
                  <div className="flex gap-3">
                    <div className="w-10 h-10 bg-blue-100 dark:bg-accent-dark/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-blue-700 dark:text-accent-dark font-medium text-sm">
                        {comment.author.charAt(0)}
                      </span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-medium text-text_primary-light dark:text-text_primary-dark">
                          {comment.author}
                        </h4>
                        <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                          {getTimeAgo(comment.createdAt)}
                        </span>
                      </div>
                      <p className="text-text_secondary-light dark:text-text_secondary-dark mb-3">
                        {comment.content}
                      </p>
                      <div className="flex items-center gap-4">
                        <button 
                          onClick={() => handleLikeComment(comment.id)}
                          disabled={!user || likingCommentId === comment.id}
                          className={`flex items-center gap-1 transition-colors ${
                            likedComments.has(comment.id)
                              ? 'text-red-500 dark:text-red-400'
                              : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-red-500 dark:hover:text-red-400'
                          } disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                          <Heart 
                            size={16} 
                            className={likedComments.has(comment.id) ? 'fill-current' : ''}
                          />
                          <span className="text-sm">{comment.likes}</span>
                        </button>
                        <button 
                          onClick={() => handleReplyClick(comment.id)}
                          className="text-text_secondary-light dark:text-text_secondary-dark hover:text-blue-600 dark:hover:text-accent-dark transition-colors text-sm"
                        >
                          Reply
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Reply Form */}
                  {replyingTo === comment.id && (
                    <div className="ml-20 mt-4 bg-background-light dark:bg-background-dark rounded-lg p-4 border border-border-light dark:border-border-dark">
                      <div className="flex gap-3">
                        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                          <User className="text-primary" size={16} />
                        </div>
                        <div className="flex-1">
                          <textarea
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder={`Reply to ${comment.author}...`}
                            className="w-full px-3 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors resize-none text-sm"
                            rows={2}
                          />
                          <div className="flex justify-end gap-2 mt-2">
                            <button
                              onClick={() => setReplyingTo(null)}
                              className="px-3 py-1 text-sm text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark transition-colors"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleSubmitReply(comment.id)}
                              disabled={!replyText.trim() || isSubmittingReply}
                              className="px-3 py-1 bg-primary text-black text-sm rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                            >
                              {isSubmittingReply ? 'Posting...' : 'Reply'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Replies - All replies to this comment grouped together */}
                  {comment.replies && comment.replies.length > 0 && (
                    <div className="ml-20 space-y-4 pl-4">
                      {comment.replies.map((reply, replyIndex) => (
                        <div key={reply.id} className="relative">
                          <div className="flex gap-3">
                            <div className="w-8 h-8 bg-blue-100 dark:bg-accent-dark/10 rounded-full flex items-center justify-center flex-shrink-0">
                              <span className="text-blue-700 dark:text-accent-dark font-medium text-xs">
                                {reply.author.charAt(0)}
                              </span>
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h5 className="font-medium text-text_primary-light dark:text-text_primary-dark text-sm">
                                  {reply.author}
                                </h5>
                                <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                                  {getTimeAgo(reply.createdAt)}
                                </span>
                              </div>
                              <p className="text-text_secondary-light dark:text-text_secondary-dark text-sm mb-2">
                                {reply.content}
                              </p>
                              <div className="flex items-center gap-3">
                                <button 
                                  onClick={() => handleLikeReply(comment.id, reply.id)}
                                  disabled={!user || likingCommentId === reply.id}
                                  className={`flex items-center gap-1 transition-colors ${
                                    likedComments.has(reply.id)
                                      ? 'text-red-500 dark:text-red-400'
                                      : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-red-500 dark:hover:text-red-400'
                                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                                >
                                  <Heart 
                                    size={14} 
                                    className={likedComments.has(reply.id) ? 'fill-current' : ''}
                                  />
                                  <span className="text-xs">{reply.likes}</span>
                                </button>
                                <button 
                                  onClick={() => handleReplyClick(reply.id)}
                                  className="text-text_secondary-light dark:text-text_secondary-dark hover:text-blue-600 dark:hover:text-accent-dark transition-colors text-xs"
                                >
                                  Reply
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Reply form for replies */}
                          {replyingTo === reply.id && (
                            <div className="ml-16 mt-3 bg-background-light dark:bg-background-dark rounded-lg p-3 border border-border-light dark:border-border-dark pl-4">
                              <div className="flex gap-3">
                                <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                                  <User className="text-primary" size={12} />
                                </div>
                                <div className="flex-1">
                                  <textarea
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    placeholder={`Reply to ${reply.author}...`}
                                    className="w-full px-2 py-1 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors resize-none text-xs"
                                    rows={2}
                                  />
                                  <div className="flex justify-end gap-2 mt-2">
                                    <button
                                      onClick={() => setReplyingTo(null)}
                                      className="px-2 py-1 text-xs text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark transition-colors"
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      onClick={() => handleSubmitReplyToReply(comment.id, reply.id)}
                                      disabled={!replyText.trim() || isSubmittingReply}
                                      className="px-2 py-1 bg-primary text-black text-xs rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                                    >
                                      {isSubmittingReply ? 'Posting...' : 'Reply'}
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Replies to replies (nested replies) */}
                          {reply.replies && reply.replies.length > 0 && (
                            <div className="ml-16 mt-3 space-y-2 pl-4">
                              {reply.replies.map((nestedReply) => (
                                <div key={nestedReply.id} className="flex gap-2">
                                  <div className="w-5 h-5 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                                    <span className="text-primary font-medium text-[10px]">
                                      {nestedReply.author.charAt(0)}
                                    </span>
                                  </div>
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                      <h6 className="font-medium text-text_primary-light dark:text-text_primary-dark text-xs">
                                        {nestedReply.author}
                                      </h6>
                                      <span className="text-[10px] text-text_secondary-light dark:text-text_secondary-dark">
                                        {getTimeAgo(nestedReply.createdAt)}
                                      </span>
                                    </div>
                                    <p className="text-text_secondary-light dark:text-text_secondary-dark text-xs mb-1">
                                      {nestedReply.content}
                                    </p>
                                    <div className="flex items-center gap-2">
                                      <button 
                                        onClick={() => handleLikeReply(comment.id, nestedReply.id)}
                                        disabled={!user || likingCommentId === nestedReply.id}
                                        className={`flex items-center gap-1 transition-colors ${
                                          likedComments.has(nestedReply.id)
                                            ? 'text-red-500 dark:text-red-400'
                                            : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-red-500 dark:hover:text-red-400'
                                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                                      >
                                        <Heart 
                                          size={10} 
                                          className={likedComments.has(nestedReply.id) ? 'fill-current' : ''}
                                        />
                                        <span className="text-[10px]">{nestedReply.likes}</span>
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {comments.length === 0 && (
            <div className="text-center py-8">
              <MessageSquare className="text-text_secondary-light dark:text-text_secondary-dark mx-auto mb-4" size={48} />
              <h3 className="text-lg font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                No comments yet
              </h3>
              <p className="text-text_secondary-light dark:text-text_secondary-dark">
                Be the first to share your thoughts about this job!
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Application Modal */}
      <JobApplicationModal
        isOpen={isApplicationModalOpen}
        onClose={() => setIsApplicationModalOpen(false)}
        jobId={job._id}
        jobTitle={job.title}
        companyName={job.company || 'Unknown Company'}
      />
    </div>
  )
}
