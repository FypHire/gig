import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import User from '../../../../../models/User'

export const dynamic = 'force-dynamic'

// PUT /api/users/[id]/profile - Update user profile (including profile picture and banner)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()

    const { id: userId } = await params
    const body = await request.json()
    const {
      profilePicture,
      bannerImage,
      name,
      bio,
      location,
      website,
      username,
      skills,
      projects,
      experience,
      education,
      openSourceContributions,
      resumes
    } = body

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    // Find the user
    const user = await User.findById(userId)
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Update profile fields
    const updateData: any = {}

    if (profilePicture !== undefined) {
      updateData.profilePicture = profilePicture
    }

    if (bannerImage !== undefined) {
      updateData.bannerImage = bannerImage
    }

    if (name !== undefined) {
      updateData.name = name
    }

    if (bio !== undefined) {
      updateData.bio = bio
    }

    if (location !== undefined) {
      updateData.location = location
    }

    if (website !== undefined) {
      updateData.website = website
    }

    if (username !== undefined) {
      updateData.username = username
    }

    if (skills !== undefined) {
      updateData.skills = skills
    }

    if (projects !== undefined) {
      updateData.projects = projects
    }

    if (experience !== undefined) {
      updateData.experience = experience
    }

    if (education !== undefined) {
      updateData.education = education
    }

    if (openSourceContributions !== undefined) {
      updateData.openSourceContributions = openSourceContributions
    }

    if (resumes !== undefined) {
      // Convert uploadedAt strings to Date objects and validate resume data
      updateData.resumes = resumes.map((resume: any) => {
        const resumeData: any = {
          url: resume.url,
          fileName: resume.fileName || ''
        }

        // Convert uploadedAt string to Date if it's a string
        if (resume.uploadedAt) {
          if (typeof resume.uploadedAt === 'string') {
            resumeData.uploadedAt = new Date(resume.uploadedAt)
          } else {
            resumeData.uploadedAt = resume.uploadedAt
          }
        } else {
          resumeData.uploadedAt = new Date()
        }

        // Check if resume URL is too large (data URLs can be very large)
        if (resume.url && resume.url.startsWith('data:')) {
          const sizeInMB = (resume.url.length * 3) / 4 / 1024 / 1024 // Approximate size in MB
          if (sizeInMB > 10) {
            console.warn(`Resume data URL is large: ${sizeInMB.toFixed(2)}MB`)
          }
        }

        // Preserve isPublic flag
        if (resume.isPublic !== undefined) {
          resumeData.isPublic = resume.isPublic
        }

        return resumeData
      })
    }

    // Update the user
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true }
    ).select('name email bio location website username profilePicture bannerImage skills projects experience education openSourceContributions resumes createdAt authId isProfessional syncedUsers savedPosts')

    if (!updatedUser) {
      return NextResponse.json(
        { error: 'User not found after update' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser
    })
  } catch (error: any) {
    console.error('Error updating profile:', error)

    // Provide more specific error messages
    let errorMessage = 'Failed to update profile'
    if (error.name === 'ValidationError') {
      errorMessage = `Validation error: ${error.message}`
    } else if (error.message && error.message.includes('BSON')) {
      errorMessage = 'Profile data is too large. Please reduce the size of your resume or other media files.'
    } else if (error.message) {
      errorMessage = `Error: ${error.message}`
    }

    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    )
  }
}
