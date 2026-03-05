'use client'

import React, { useState } from 'react'
import { X, Image, FileText, Briefcase, Users, MapPin, DollarSign, Calendar } from 'lucide-react'
import { useUserStore as useUser } from '../../stores/userStore'

interface PostModalProps {
  isOpen: boolean
  onClose: () => void
  onPost: (post: any) => void
}

export default function PostModal({ isOpen, onClose, onPost }: PostModalProps) {
  const { user, isProfessional } = useUser()
  const [postType, setPostType] = useState<'post' | 'job'>('post')
  const [formData, setFormData] = useState({
    content: '',
    image: '',
    // Job-specific fields
    title: '',
    company: '',
    location: '',
    salary: '',
    type: 'Full-time',
    description: '',
    requirements: '',
    benefits: ''
  })

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const newPost = {
      id: Date.now().toString(),
      author: user?.name || 'User',
      username: user?.email?.split('@')[0] || 'user',
      content: formData.content,
      postType: postType,
      createdAt: new Date(),
      likes: 0,
      comments: 0,
      // Job-specific data
      ...(postType === 'job' && {
        title: formData.title,
        company: formData.company,
        location: formData.location,
        salary: formData.salary,
        type: formData.type,
        description: formData.description,
        requirements: formData.requirements,
        benefits: formData.benefits
      })
    }

    onPost(newPost)
    onClose()
    
    // Reset form
    setFormData({
      content: '',
      image: '',
      title: '',
      company: '',
      location: '',
      salary: '',
      type: 'Full-time',
      description: '',
      requirements: '',
      benefits: ''
    })
    setPostType('post')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md overflow-y-auto p-4 animate-in fade-in duration-300">
      <div className="w-full max-w-2xl bg-surface-light dark:bg-surface-dark rounded-3xl shadow-2xl max-h-[90vh] overflow-y-auto scrollbar-hide border border-border-light/20 dark:border-border-dark/20 animate-in slide-in-from-bottom-4 duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border-light/30 dark:border-border-dark/30 sticky top-0 bg-gradient-to-r from-surface-light to-surface-light/95 dark:from-surface-dark dark:to-surface-dark/95 backdrop-blur-sm rounded-t-3xl z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
              <FileText size={20} className="text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark bg-gradient-to-r from-text_primary-light to-primary dark:from-text_primary-dark dark:to-primary bg-clip-text text-transparent">
                Create Post
              </h2>
              <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Share your thoughts or post a job</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-3 rounded-xl hover:bg-background-light dark:hover:bg-background-dark transition-all duration-200 hover:scale-105 group"
          >
            <X size={20} className="text-text_secondary-light dark:text-text_secondary-dark group-hover:text-text_primary-light dark:group-hover:text-text_primary-dark transition-colors" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Post Type Selection */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setPostType('post')}
              className={`flex-1 px-4 py-3 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
                postType === 'post'
                  ? 'bg-primary text-black shadow-lg'
                  : 'bg-background-light dark:bg-background-dark text-text_primary-light dark:text-text_primary-dark border border-border-light/50 dark:border-border-dark/50 hover:bg-surface-light dark:hover:bg-surface-dark'
              }`}
            >
              <FileText size={18} />
              Regular Post
            </button>
            {isProfessional && (
              <button
                type="button"
                onClick={() => setPostType('job')}
                className={`flex-1 px-4 py-3 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
                  postType === 'job'
                    ? 'bg-accent text-black shadow-lg'
                    : 'bg-background-light dark:bg-background-dark text-text_primary-light dark:text-text_primary-dark border border-border-light/50 dark:border-border-dark/50 hover:bg-surface-light dark:hover:bg-surface-dark'
                }`}
              >
                <Briefcase size={18} />
                Job Post
              </button>
            )}
          </div>

          {/* Job Post Fields */}
          {postType === 'job' && (
            <div className="space-y-4 p-4 bg-gradient-to-br from-accent/10 to-accent/5 rounded-xl border border-accent/20">
              <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark flex items-center gap-2">
                <Briefcase size={20} className="text-accent" />
                Job Details
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark">
                    Job Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all duration-200 text-text_primary-light dark:text-text_primary-dark"
                    placeholder="e.g., Senior React Developer"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark">
                    Company *
                  </label>
                  <input
                    type="text"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all duration-200 text-text_primary-light dark:text-text_primary-dark"
                    placeholder="Company name"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark">
                    Location
                  </label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all duration-200 text-text_primary-light dark:text-text_primary-dark"
                    placeholder="e.g., San Francisco, CA or Remote"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark">
                    Salary Range
                  </label>
                  <input
                    type="text"
                    value={formData.salary}
                    onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                    className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all duration-200 text-text_primary-light dark:text-text_primary-dark"
                    placeholder="e.g., $80,000 - $120,000"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark">
                  Job Type
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all duration-200 text-text_primary-light dark:text-text_primary-dark"
                >
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Internship">Internship</option>
                  <option value="Freelance">Freelance</option>
                </select>
              </div>
              
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark">
                  Job Description *
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all duration-200 text-text_primary-light dark:text-text_primary-dark resize-none"
                  placeholder="Describe the role, responsibilities, and what you're looking for..."
                  required
                />
              </div>
            </div>
          )}

          {/* Content */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark">
              {postType === 'job' ? 'Additional Information' : 'What\'s on your mind?'} *
            </label>
            <textarea
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              rows={4}
              className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark resize-none"
              placeholder={postType === 'job' ? 'Add any additional details about the job...' : 'Share your thoughts, experiences, or insights...'}
              required
            />
          </div>

          {/* Footer */}
          <div className="flex justify-between items-center pt-4 border-t border-border-light/30 dark:border-border-dark/30">
            <div className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
              💡 {postType === 'job' ? 'Professional accounts can post jobs to attract talent' : 'Share your experiences and connect with the community'}
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 border border-border-light/50 dark:border-border-dark/50 text-text_primary-light dark:text-text_primary-dark rounded-xl hover:bg-background-light dark:hover:bg-background-dark transition-all duration-200 font-semibold hover:scale-105"
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`px-8 py-3 rounded-xl transition-all duration-200 font-semibold shadow-lg hover:shadow-xl hover:scale-105 ${
                  postType === 'job'
                    ? 'bg-gradient-to-r from-accent to-accent/90 text-black hover:from-accent/90 hover:to-accent'
                    : 'bg-gradient-to-r from-primary to-primary/90 text-black hover:from-primary/90 hover:to-primary'
                }`}
              >
                {postType === 'job' ? 'Post Job' : 'Post'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}