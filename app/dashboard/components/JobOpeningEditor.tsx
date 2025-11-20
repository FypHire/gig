'use client'

import React, { useState, useEffect } from 'react'
import { X, Save, Eye, Image as ImageIcon, Link as LinkIcon, Bold, Italic, List, Loader2 } from 'lucide-react'

interface JobOpeningEditorProps {
  isOpen: boolean
  onClose: () => void
  onSave: () => void
  editingJob?: any
  userId: string
}

export default function JobOpeningEditor({
  isOpen,
  onClose,
  onSave,
  editingJob,
  userId
}: JobOpeningEditorProps) {
  const [formData, setFormData] = useState({
    title: '',
    company: '',
    companyLogo: '',
    content: '',
    excerpt: '',
    featuredImage: '',
    location: '',
    jobType: 'Full-time',
    salary: '',
    tags: [] as string[],
    status: 'draft',
    deadline: '',
    applyUrl: '',
    contactEmail: '',
    requirements: [] as string[],
    benefits: [] as string[]
  })

  const [tagInput, setTagInput] = useState('')
  const [requirementInput, setRequirementInput] = useState('')
  const [benefitInput, setBenefitInput] = useState('')
  const [saving, setSaving] = useState(false)
  const [preview, setPreview] = useState(false)

  useEffect(() => {
    if (editingJob) {
      setFormData({
        title: editingJob.title || '',
        company: editingJob.company || '',
        companyLogo: editingJob.companyLogo || '',
        content: editingJob.content || '',
        excerpt: editingJob.excerpt || '',
        featuredImage: editingJob.featuredImage || '',
        location: editingJob.location || '',
        jobType: editingJob.jobType || 'Full-time',
        salary: editingJob.salary || '',
        tags: editingJob.tags || [],
        status: editingJob.status || 'draft',
        deadline: editingJob.deadline ? new Date(editingJob.deadline).toISOString().split('T')[0] : '',
        applyUrl: editingJob.applyUrl || '',
        contactEmail: editingJob.contactEmail || '',
        requirements: editingJob.requirements || [],
        benefits: editingJob.benefits || []
      })
    }
  }, [editingJob])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const url = editingJob 
        ? `/api/job-openings/${editingJob._id}`
        : '/api/job-openings'
      
      const method = editingJob ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          createdBy: userId
        })
      })

      const data = await response.json()

      if (data.success) {
        alert(editingJob ? 'Job opening updated!' : 'Job opening created!')
        onSave()
        onClose()
      } else {
        alert('Error: ' + data.error)
      }
    } catch (error) {
      console.error('Error saving job opening:', error)
      alert('Failed to save job opening')
    } finally {
      setSaving(false)
    }
  }

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }))
      setTagInput('')
    }
  }

  const removeTag = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }))
  }

  const addRequirement = () => {
    if (requirementInput.trim()) {
      setFormData(prev => ({
        ...prev,
        requirements: [...prev.requirements, requirementInput.trim()]
      }))
      setRequirementInput('')
    }
  }

  const removeRequirement = (index: number) => {
    setFormData(prev => ({
      ...prev,
      requirements: prev.requirements.filter((_, i) => i !== index)
    }))
  }

  const addBenefit = () => {
    if (benefitInput.trim()) {
      setFormData(prev => ({
        ...prev,
        benefits: [...prev.benefits, benefitInput.trim()]
      }))
      setBenefitInput('')
    }
  }

  const removeBenefit = (index: number) => {
    setFormData(prev => ({
      ...prev,
      benefits: prev.benefits.filter((_, i) => i !== index)
    }))
  }

  const insertMarkdown = (type: string) => {
    const textarea = document.getElementById('content-editor') as HTMLTextAreaElement
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selectedText = formData.content.substring(start, end)
    let newText = ''

    switch (type) {
      case 'bold':
        newText = `**${selectedText || 'bold text'}**`
        break
      case 'italic':
        newText = `*${selectedText || 'italic text'}*`
        break
      case 'link':
        newText = `[${selectedText || 'link text'}](url)`
        break
      case 'image':
        newText = `![alt text](image-url)`
        break
      case 'list':
        newText = `\n- ${selectedText || 'list item'}\n`
        break
      case 'heading':
        newText = `\n## ${selectedText || 'Heading'}\n`
        break
    }

    const newContent = formData.content.substring(0, start) + newText + formData.content.substring(end)
    setFormData(prev => ({ ...prev, content: newContent }))
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl max-w-6xl w-full max-h-[95vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {editingJob ? 'Edit Job Opening' : 'Create Job Opening'}
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPreview(!preview)}
              className="px-4 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg flex items-center gap-2 transition-colors"
            >
              <Eye size={18} />
              {preview ? 'Edit' : 'Preview'}
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6">
          {preview ? (
            <div className="prose dark:prose-invert max-w-none">
              <h1>{formData.title}</h1>
              <p className="text-gray-600 dark:text-gray-400">
                {formData.company} • {formData.location} • {formData.jobType}
              </p>
              {formData.featuredImage && (
                <img src={formData.featuredImage} alt={formData.title} className="w-full rounded-lg" />
              )}
              <div dangerouslySetInnerHTML={{ __html: formData.content.replace(/\n/g, '<br/>') }} />
            </div>
          ) : (
            <div className="space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Job Title *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Company *</label>
                  <input
                    type="text"
                    value={formData.company}
                    onChange={(e) => setFormData(prev => ({ ...prev, company: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Location *</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Job Type *</label>
                  <select
                    value={formData.jobType}
                    onChange={(e) => setFormData(prev => ({ ...prev, jobType: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800"
                    required
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                    <option value="Remote">Remote</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Salary</label>
                  <input
                    type="text"
                    value={formData.salary}
                    onChange={(e) => setFormData(prev => ({ ...prev, salary: e.target.value }))}
                    placeholder="e.g., $80k - $120k"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Status *</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800"
                    required
                  >
                    <option value="draft">Draft</option>
                    <option value="active">Active</option>
                    <option value="closing-soon">Closing Soon</option>
                    <option value="expired">Expired</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Deadline</label>
                  <input
                    type="date"
                    value={formData.deadline}
                    onChange={(e) => setFormData(prev => ({ ...prev, deadline: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Apply URL</label>
                  <input
                    type="url"
                    value={formData.applyUrl}
                    onChange={(e) => setFormData(prev => ({ ...prev, applyUrl: e.target.value }))}
                    placeholder="https://..."
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800"
                  />
                </div>
              </div>

              {/* Images */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Featured Image URL</label>
                  <input
                    type="url"
                    value={formData.featuredImage}
                    onChange={(e) => setFormData(prev => ({ ...prev, featuredImage: e.target.value }))}
                    placeholder="https://..."
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Company Logo URL</label>
                  <input
                    type="url"
                    value={formData.companyLogo}
                    onChange={(e) => setFormData(prev => ({ ...prev, companyLogo: e.target.value }))}
                    placeholder="https://..."
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800"
                  />
                </div>
              </div>

              {/* Excerpt */}
              <div>
                <label className="block text-sm font-medium mb-2">Short Description (Excerpt) *</label>
                <textarea
                  value={formData.excerpt}
                  onChange={(e) => setFormData(prev => ({ ...prev, excerpt: e.target.value }))}
                  rows={2}
                  maxLength={300}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">{formData.excerpt.length}/300 characters</p>
              </div>

              {/* Rich Text Editor */}
              <div>
                <label className="block text-sm font-medium mb-2">Job Description (Markdown) *</label>
                <div className="border border-gray-300 dark:border-gray-700 rounded-lg overflow-hidden">
                  {/* Toolbar */}
                  <div className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-800 border-b border-gray-300 dark:border-gray-700">
                    <button type="button" onClick={() => insertMarkdown('bold')} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded" title="Bold">
                      <Bold size={18} />
                    </button>
                    <button type="button" onClick={() => insertMarkdown('italic')} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded" title="Italic">
                      <Italic size={18} />
                    </button>
                    <button type="button" onClick={() => insertMarkdown('link')} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded" title="Link">
                      <LinkIcon size={18} />
                    </button>
                    <button type="button" onClick={() => insertMarkdown('image')} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded" title="Image">
                      <ImageIcon size={18} />
                    </button>
                    <button type="button" onClick={() => insertMarkdown('list')} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded" title="List">
                      <List size={18} />
                    </button>
                    <button type="button" onClick={() => insertMarkdown('heading')} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-sm font-bold" title="Heading">
                      H2
                    </button>
                  </div>
                  {/* Editor */}
                  <textarea
                    id="content-editor"
                    value={formData.content}
                    onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                    rows={12}
                    className="w-full px-4 py-2 bg-white dark:bg-gray-800 font-mono text-sm"
                    placeholder="Write your job description here... Use markdown for formatting."
                    required
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Markdown supported: **bold**, *italic*, [link](url), ![image](url), ## Heading
                </p>
              </div>

              {/* Tags */}
              <div>
                <label className="block text-sm font-medium mb-2">Tags</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                    placeholder="Add tag..."
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800"
                  />
                  <button type="button" onClick={addTag} className="px-4 py-2 bg-primary text-black rounded-lg">
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.tags.map(tag => (
                    <span key={tag} className="px-3 py-1 bg-primary/20 text-primary rounded-full text-sm flex items-center gap-2">
                      {tag}
                      <button type="button" onClick={() => removeTag(tag)} className="hover:text-red-500">
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Requirements */}
              <div>
                <label className="block text-sm font-medium mb-2">Requirements</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={requirementInput}
                    onChange={(e) => setRequirementInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addRequirement())}
                    placeholder="Add requirement..."
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800"
                  />
                  <button type="button" onClick={addRequirement} className="px-4 py-2 bg-primary text-black rounded-lg">
                    Add
                  </button>
                </div>
                <ul className="space-y-2">
                  {formData.requirements.map((req, idx) => (
                    <li key={idx} className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-800 rounded">
                      <span className="flex-1">{req}</span>
                      <button type="button" onClick={() => removeRequirement(idx)} className="text-red-500 hover:text-red-700">
                        <X size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Benefits */}
              <div>
                <label className="block text-sm font-medium mb-2">Benefits</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={benefitInput}
                    onChange={(e) => setBenefitInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addBenefit())}
                    placeholder="Add benefit..."
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800"
                  />
                  <button type="button" onClick={addBenefit} className="px-4 py-2 bg-primary text-black rounded-lg">
                    Add
                  </button>
                </div>
                <ul className="space-y-2">
                  {formData.benefits.map((benefit, idx) => (
                    <li key={idx} className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-800 rounded">
                      <span className="flex-1">{benefit}</span>
                      <button type="button" onClick={() => removeBenefit(idx)} className="text-red-500 hover:text-red-700">
                        <X size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-4">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="px-6 py-2 bg-primary hover:bg-primary/90 text-black rounded-lg font-semibold transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {saving ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                Saving...
              </>
            ) : (
              <>
                <Save size={18} />
                {editingJob ? 'Update' : 'Create'} Job Opening
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
