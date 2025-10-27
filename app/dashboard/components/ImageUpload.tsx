'use client'

import React, { useState, useRef } from 'react'
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react'

interface ImageUploadProps {
  currentImage?: string
  onImageChange: (imageUrl: string) => void
  type: 'profile' | 'banner'
  className?: string
}

export default function ImageUpload({ 
  currentImage, 
  onImageChange, 
  type, 
  className = '' 
}: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false)
  const [preview, setPreview] = useState<string | null>(currentImage || null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file')
      return
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image size must be less than 5MB')
      return
    }

    try {
      setIsUploading(true)

      // Create preview
      const reader = new FileReader()
      reader.onload = (e) => {
        setPreview(e.target?.result as string)
      }
      reader.readAsDataURL(file)

      // For now, we'll use a data URL as the image URL
      // In a real app, you'd upload to a cloud service like Cloudinary, AWS S3, etc.
      const imageUrl = await uploadImage(file)
      onImageChange(imageUrl)
    } catch (error) {
      console.error('Error uploading image:', error)
      alert('Failed to upload image. Please try again.')
      setPreview(currentImage || null)
    } finally {
      setIsUploading(false)
    }
  }

  const uploadImage = async (file: File): Promise<string> => {
    // This is a mock implementation
    // In a real app, you would:
    // 1. Upload to a cloud service (Cloudinary, AWS S3, etc.)
    // 2. Get the public URL back
    // 3. Return that URL
    
    // For now, we'll create a data URL
    return new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        resolve(e.target?.result as string)
      }
      reader.readAsDataURL(file)
    })
  }

  const handleRemoveImage = () => {
    setPreview(null)
    onImageChange('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const isProfile = type === 'profile'
  const aspectRatio = isProfile ? 'aspect-square' : 'aspect-video'

  return (
    <div className={`relative ${className}`}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
        disabled={isUploading}
      />

      {preview ? (
        <div className={`relative group ${aspectRatio} rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-700 shadow-lg border-2 border-gray-200 dark:border-gray-600`}>
          <img
            src={preview}
            alt={isProfile ? 'Profile picture' : 'Banner image'}
            className="w-full h-full object-cover"
          />
          
          {/* Overlay with controls */}
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center gap-3">
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="px-4 py-2 bg-white text-gray-900 rounded-lg hover:bg-gray-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm font-medium shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              {isUploading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Upload size={16} />
              )}
              {isUploading ? 'Uploading...' : 'Change'}
            </button>
            <button
              onClick={handleRemoveImage}
              disabled={isUploading}
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm font-medium shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <X size={16} />
              Remove
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => fileInputRef.current?.click()}
          className={`${aspectRatio} rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 flex flex-col items-center justify-center cursor-pointer hover:border-primary hover:bg-primary/5 transition-all duration-300 group ${isUploading ? 'opacity-50 cursor-not-allowed' : ''} shadow-lg hover:shadow-xl`}
        >
          {isUploading ? (
            <div className="flex flex-col items-center gap-3">
              <Loader2 size={40} className="text-primary animate-spin" />
              <p className="text-sm text-gray-600 dark:text-gray-300 font-medium">Uploading...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center group-hover:bg-primary/20 transition-colors duration-300">
                <ImageIcon size={32} className="text-primary group-hover:scale-110 transition-transform duration-300" />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Click to upload {isProfile ? 'profile picture' : 'banner image'}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  PNG, JPG up to 5MB
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
