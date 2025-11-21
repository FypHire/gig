'use client'

import React, { useState, useRef, useCallback, useEffect } from 'react'
import { Upload, X, Image as ImageIcon, Loader2, Crop, Check } from 'lucide-react'
import Cropper from 'react-easy-crop'
import { Area } from 'react-easy-crop'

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
  const [showCropper, setShowCropper] = useState(false)
  
  // Update preview when currentImage changes
  useEffect(() => {
    if (currentImage) {
      setPreview(currentImage)
    }
  }, [currentImage])
  const [imageToCrop, setImageToCrop] = useState<string | null>(null)
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const onCropComplete = useCallback((croppedArea: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels)
  }, [])

  const createImage = (url: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
      const image = new Image()
      image.addEventListener('load', () => resolve(image))
      image.addEventListener('error', (error) => reject(error))
      image.src = url
    })

  const getCroppedImg = async (imageSrc: string, pixelCrop: Area): Promise<string> => {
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

    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          throw new Error('Canvas is empty')
        }
        const reader = new FileReader()
        reader.readAsDataURL(blob)
        reader.onloadend = () => {
          resolve(reader.result as string)
        }
      }, 'image/jpeg')
    })
  }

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

    // Create preview and show cropper
    const reader = new FileReader()
    reader.onload = (e) => {
      setImageToCrop(e.target?.result as string)
      setShowCropper(true)
      setCrop({ x: 0, y: 0 })
      setZoom(1)
    }
    reader.readAsDataURL(file)
  }

  const handleCropConfirm = async () => {
    if (!imageToCrop || !croppedAreaPixels) return

    try {
      setIsUploading(true)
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
        throw new Error("Failed to upload image")
      }
      
      const result = await uploadResponse.json()
      setPreview(result.url)
      onImageChange(result.url)
      setShowCropper(false)
      setImageToCrop(null)
    } catch (error) {
      console.error('Error cropping/uploading image:', error)
      alert('Failed to crop/upload image. Please try again.')
    } finally {
      setIsUploading(false)
    }
  }

  const handleCropCancel = () => {
    setShowCropper(false)
    setImageToCrop(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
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
  const cropAspect = isProfile ? 1 : 16 / 9

  return (
    <>
      {/* Cropper Modal */}
      {showCropper && imageToCrop && (
        <div className="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                  <Crop size={20} className="text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    Crop Your Image
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Adjust the crop area to select the portion you want
                  </p>
                </div>
              </div>
              <button
                onClick={handleCropCancel}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            {/* Cropper Area */}
            <div className="relative flex-1 min-h-[300px] max-h-[500px] bg-gray-900">
              <Cropper
                image={imageToCrop}
                crop={crop}
                zoom={zoom}
                aspect={cropAspect}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
                objectFit="contain"
              />
            </div>

            {/* Controls */}
            <div className="px-6 py-4 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Zoom
                </label>
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.1}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary"
                />
              </div>

              <div className="flex gap-3 justify-end">
                <button
                  onClick={handleCropCancel}
                  className="px-6 py-2.5 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200 font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCropConfirm}
                  disabled={isUploading}
                  className="px-6 py-2.5 bg-primary text-black rounded-xl hover:bg-primary/90 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isUploading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Check size={16} />
                      Apply Crop
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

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
          
          {/* Overlay with controls - Only visible on hover */}
          <div className={`absolute inset-0 bg-black/0 group-hover:bg-black/60 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100 ${isProfile ? 'flex-col gap-2' : 'flex-row gap-3'}`}>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="px-4 py-2 bg-white text-gray-900 rounded-lg hover:bg-gray-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm font-medium shadow-lg hover:shadow-xl transform hover:scale-105 whitespace-nowrap"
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
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm font-medium shadow-lg hover:shadow-xl transform hover:scale-105 whitespace-nowrap"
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
    </>
  )
}
