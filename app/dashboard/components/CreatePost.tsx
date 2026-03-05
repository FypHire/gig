'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Image, Smile, Calendar, MapPin, X, Briefcase, Zap, Upload } from 'lucide-react'
import { useUserStore as useUser } from '../../stores/userStore'
import data from '@emoji-mart/data'
import Picker from '@emoji-mart/react'
import Cropper from 'react-easy-crop'

interface CreatePostProps {
  onPost: (content: string, postType?: 'post' | 'job' | 'gig', commentsEnabled?: boolean, images?: string[], location?: string, scheduledDate?: string) => void
}

const placeholders = [
  "Share your career wins...",
  "What's your next move?",
  "Drop some industry insights...",
  "Looking for opportunities?",
]

export default function CreatePost({ onPost }: CreatePostProps) {
  const { user } = useUser()
  const [content, setContent] = useState('')
  const [isExpanded, setIsExpanded] = useState(false)
  const [postType, setPostType] = useState<'post' | 'job' | 'gig'>('post')
  const [commentsEnabled, setCommentsEnabled] = useState(true)
  const [currentPlaceholder, setCurrentPlaceholder] = useState('')
  const [placeholderIndex, setPlaceholderIndex] = useState(0)
  const [charIndex, setCharIndex] = useState(0)
  const [isDeleting, setIsDeleting] = useState(false)
  const [images, setImages] = useState<string[]>([])
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [location, setLocation] = useState('')
  const [showLocationInput, setShowLocationInput] = useState(false)
  const [scheduledDate, setScheduledDate] = useState('')
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [showCropModal, setShowCropModal] = useState(false)
  const [imageToCrop, setImageToCrop] = useState<string | null>(null)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null)
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const emojiPickerRef = useRef<HTMLDivElement>(null)

  // Typewriter effect for placeholder
  useEffect(() => {
    const targetText = placeholders[placeholderIndex]
    
    const timeout = setTimeout(() => {
      if (!isDeleting) {
        // Typing
        if (charIndex < targetText.length) {
          setCurrentPlaceholder(targetText.slice(0, charIndex + 1))
          setCharIndex(charIndex + 1)
        } else {
          // Pause before deleting
          setTimeout(() => setIsDeleting(true), 2000)
        }
      } else {
        // Deleting
        if (charIndex > 0) {
          setCurrentPlaceholder(targetText.slice(0, charIndex - 1))
          setCharIndex(charIndex - 1)
        } else {
          // Move to next placeholder
          setIsDeleting(false)
          setPlaceholderIndex((placeholderIndex + 1) % placeholders.length)
        }
      }
    }, isDeleting ? 50 : 100)

    return () => clearTimeout(timeout)
  }, [charIndex, isDeleting, placeholderIndex])

  // Close emoji picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target as Node)) {
        setShowEmojiPicker(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setUploading(true)
    try {
      for (let i = 0; i < Math.min(files.length, 4 - images.length); i++) {
        const file = files[i]
        
        // Check if it's a video
        if (file.type.startsWith('video/')) {
          // For videos, upload directly to Cloudinary
          const formData = new FormData()
          formData.append("file", file)
          
          const response = await fetch("/api/upload", {
            method: "POST",
            body: formData,
          })
          
          if (!response.ok) {
            throw new Error("Failed to upload video")
          }
          
          const result = await response.json()
          setImages(prev => [...prev, result.url])
        } else if (file.type.startsWith('image/')) {
          // For images, show crop modal
          const reader = new FileReader()
          const base64 = await new Promise<string>((resolve) => {
            reader.onloadend = () => resolve(reader.result as string)
            reader.readAsDataURL(file)
          })
          setImageToCrop(base64)
          setShowCropModal(true)
          break // Only crop one image at a time
        }
      }
    } catch (error) {
      console.error('Error uploading media:', error)
      alert('Failed to upload media')
    } finally {
      setUploading(false)
    }
    
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const createImage = (url: string): Promise<HTMLImageElement> =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const image = document.createElement('img')
      image.addEventListener('load', () => resolve(image))
      image.addEventListener('error', (error: Event) => reject(error))
      image.src = url
    })

  const getCroppedImg = async (imageSrc: string, pixelCrop: any): Promise<string> => {
    const image = await createImage(imageSrc)
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')

    if (!ctx) {
      throw new Error('No 2d context')
    }

    canvas.width = pixelCrop.width
    canvas.height = pixelCrop.height

    ctx.drawImage(
      image,
      pixelCrop.x,
      pixelCrop.y,
      pixelCrop.width,
      pixelCrop.height,
      0,
      0,
      pixelCrop.width,
      pixelCrop.height
    )

    return canvas.toDataURL('image/jpeg', 0.9)
  }

  const handleCropComplete = async () => {
    if (!imageToCrop) {
      alert('No image to crop')
      return
    }

    if (!croppedAreaPixels) {
      alert('Please wait for the crop area to be calculated')
      return
    }

    try {
      setUploading(true)
      const croppedImage = await getCroppedImg(imageToCrop, croppedAreaPixels)
      
      // Convert data URL to blob and upload to Cloudinary
      const response = await fetch(croppedImage)
      const blob = await response.blob()
      const file = new File([blob], "cropped-image.jpg", { type: "image/jpeg" })
      
      const formData = new FormData()
      formData.append("file", file)
      
      const uploadResponse = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })
      
      if (!uploadResponse.ok) {
        throw new Error("Failed to upload cropped image")
      }
      
      const result = await uploadResponse.json()
      setImages(prev => [...prev, result.url])
      setShowCropModal(false)
      setImageToCrop(null)
      setCroppedAreaPixels(null)
      setCrop({ x: 0, y: 0 })
      setZoom(1)
    } catch (error) {
      console.error('Error cropping/uploading image:', error)
      alert('Failed to crop/upload image. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  const handleSkipCrop = () => {
    if (imageToCrop) {
      setImages(prev => [...prev, imageToCrop])
    }
    setShowCropModal(false)
    setImageToCrop(null)
    setCroppedAreaPixels(null)
    setCrop({ x: 0, y: 0 })
    setZoom(1)
  }

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index))
  }

  const handleEmojiSelect = (emoji: any) => {
    setContent(content + emoji.native)
    setShowEmojiPicker(false)
  }

  const handlePost = () => {
    if (content.trim()) {
      onPost(content, postType, commentsEnabled, images, location || undefined, scheduledDate || undefined)
      setContent('')
      setImages([])
      setLocation('')
      setScheduledDate('')
      setIsExpanded(false)
      setPostType('post')
      setCommentsEnabled(true)
      setShowLocationInput(false)
      setShowDatePicker(false)
    }
  }

  const maxChars = 500

  return (
    <div className="bg-surface-light dark:bg-surface-dark border-b border-border-light/50 dark:border-border-dark/50 p-3 md:p-4">
      <div className="flex gap-3">
        {/* User Avatar */}
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent to-primary flex items-center justify-center flex-shrink-0 overflow-hidden">
          {user?.profilePicture ? (
            <img 
              src={user.profilePicture} 
              alt={user.name} 
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-base font-bold text-white">
              {user?.name?.charAt(0)?.toUpperCase() || 'Y'}
            </span>
          )}
        </div>

        {/* Input Area */}
        <div className="flex-1">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onFocus={() => setIsExpanded(true)}
            placeholder={currentPlaceholder}
            className="w-full bg-transparent text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark text-sm md:text-base resize-none focus:outline-none"
            rows={isExpanded ? 3 : 1}
          />

          {isExpanded && (
            <>
              {/* Post Type Tags */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">Tag as:</span>
                  <button
                    onClick={() => setPostType('post')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                      postType === 'post'
                        ? 'bg-primary text-black'
                        : 'bg-background-light dark:bg-background-dark text-text_secondary-light dark:text-text_secondary-dark hover:bg-primary/10'
                    }`}
                  >
                    💭 Post
                  </button>
                  <button
                    onClick={() => setPostType('job')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                      postType === 'job'
                        ? 'bg-accent text-black'
                        : 'bg-background-light dark:bg-background-dark text-text_secondary-light dark:text-text_secondary-dark hover:bg-accent/10'
                    }`}
                  >
                    <Briefcase size={12} /> Job
                  </button>
                  <button
                    onClick={() => setPostType('gig')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                      postType === 'gig'
                        ? 'bg-gradient-to-r from-primary to-accent text-black'
                        : 'bg-background-light dark:bg-background-dark text-text_secondary-light dark:text-text_secondary-dark hover:bg-primary/10'
                    }`}
                  >
                    <Zap size={12} /> Gig
                  </button>
                </div>
                
                {/* Comments Toggle */}
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={commentsEnabled}
                    onChange={(e) => setCommentsEnabled(e.target.checked)}
                    className="w-3.5 h-3.5 rounded accent-primary cursor-pointer"
                  />
                  <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                    Allow comments
                  </span>
                </label>
              </div>

              {/* Media Previews */}
              {images.length > 0 && (
                <div className="grid grid-cols-2 gap-2 mb-3">
                  {images.map((media, index) => {
                    const isVideo = media.startsWith('data:video')
                    return (
                      <div key={index} className="relative group">
                        {isVideo ? (
                          <video 
                            src={media} 
                            className="w-full h-32 object-cover rounded-lg bg-black"
                            controls
                          />
                        ) : (
                          <img 
                            src={media} 
                            alt={`Upload ${index + 1}`} 
                            className="w-full h-32 object-cover rounded-lg"
                          />
                        )}
                        <button
                          onClick={() => removeImage(index)}
                          className="absolute top-1 right-1 p-1 bg-black/70 rounded-full text-white hover:bg-black transition-colors"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    )
                  })}
                </div>
              )}

              {/* Location Input */}
              {showLocationInput && (
                <div className="mb-3">
                  <div className="flex items-center gap-2 p-2 bg-background-light dark:bg-background-dark rounded-lg border border-border-light dark:border-border-dark">
                    <MapPin size={16} className="text-primary" />
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Add location..."
                      className="flex-1 bg-transparent text-sm focus:outline-none text-text_primary-light dark:text-text_primary-dark"
                    />
                    <button
                      onClick={() => {
                        setShowLocationInput(false)
                        setLocation('')
                      }}
                      className="text-text_secondary-light dark:text-text_secondary-dark hover:text-red-500"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
              )}

              {/* Date Picker */}
              {showDatePicker && (
                <div className="mb-3">
                  <div className="flex items-center gap-2 p-2 bg-background-light dark:bg-background-dark rounded-lg border border-border-light dark:border-border-dark">
                    <Calendar size={16} className="text-primary" />
                    <input
                      type="datetime-local"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      min={new Date().toISOString().slice(0, 16)}
                      className="flex-1 bg-transparent text-sm focus:outline-none text-text_primary-light dark:text-text_primary-dark"
                    />
                    <button
                      onClick={() => {
                        setShowDatePicker(false)
                        setScheduledDate('')
                      }}
                      className="text-text_secondary-light dark:text-text_secondary-dark hover:text-red-500"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
              )}

              {/* Bottom Actions */}
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-border-light/50 dark:border-border-dark/50">
                <div className="flex items-center gap-1 relative">
                  {/* Media Upload */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,video/*"
                    multiple
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    disabled={images.length >= 4 || uploading}
                    className="p-2 rounded-full text-primary hover:bg-primary/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Add images (max 4)"
                  >
                    {uploading ? <Upload size={18} className="animate-pulse" /> : <Image size={18} />}
                  </button>

                  {/* Emoji Picker */}
                  <div className="relative" ref={emojiPickerRef}>
                    <button 
                      onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                      className="p-2 rounded-full text-primary hover:bg-primary/10 transition-colors"
                      title="Add emoji"
                    >
                      <Smile size={18} />
                    </button>
                    {showEmojiPicker && (
                      <div className="absolute bottom-full left-0 mb-2 z-50">
                        <Picker 
                          data={data} 
                          onEmojiSelect={handleEmojiSelect}
                          theme="auto"
                          previewPosition="none"
                          skinTonePosition="none"
                        />
                      </div>
                    )}
                  </div>

                  {/* Schedule Post */}
                  <button 
                    onClick={() => setShowDatePicker(!showDatePicker)}
                    className={`p-2 rounded-full transition-colors ${showDatePicker ? 'text-primary bg-primary/10' : 'text-primary hover:bg-primary/10'}`}
                    title="Schedule post"
                  >
                    <Calendar size={18} />
                  </button>

                  {/* Location */}
                  <button 
                    onClick={() => setShowLocationInput(!showLocationInput)}
                    className={`p-2 rounded-full transition-colors ${showLocationInput ? 'text-primary bg-primary/10' : 'text-primary hover:bg-primary/10'}`}
                    title="Add location"
                  >
                    <MapPin size={18} />
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`text-xs ${content.length > maxChars ? 'text-red-500' : 'text-text_secondary-light dark:text-text_secondary-dark'}`}>
                    {content.length}/{maxChars}
                  </span>
                  <button
                    onClick={handlePost}
                    disabled={!content.trim() || content.length > maxChars || uploading}
                    className="px-4 py-1.5 bg-primary text-black text-sm font-bold rounded-full hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {postType === 'post' ? 'Post' : postType === 'job' ? 'Post Job' : 'Post Gig'}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Crop Modal */}
      {showCropModal && imageToCrop && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Crop Image</h3>
              <button
                onClick={() => {
                  setShowCropModal(false)
                  setImageToCrop(null)
                }}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="relative h-[400px] bg-gray-900">
              <Cropper
                image={imageToCrop}
                crop={crop}
                zoom={zoom}
                aspect={16 / 9}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={(_, croppedAreaPixels) => {
                  console.log('Crop complete:', croppedAreaPixels)
                  setCroppedAreaPixels(croppedAreaPixels)
                }}
                onCropAreaChange={(croppedArea, croppedAreaPixels) => {
                  console.log('Crop area changed:', croppedAreaPixels)
                }}
              />
            </div>

            <div className="p-4 space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                  Zoom
                </label>
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.1}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div className="flex gap-2 justify-between">
                <button
                  onClick={handleSkipCrop}
                  className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  Skip Crop
                </button>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setShowCropModal(false)
                      setImageToCrop(null)
                      setCroppedAreaPixels(null)
                    }}
                    className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCropComplete}
                    disabled={!croppedAreaPixels}
                    className="px-4 py-2 bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Apply Crop
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
