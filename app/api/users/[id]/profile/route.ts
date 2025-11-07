import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import User from '../../../../../models/User'

export const dynamic = 'force-dynamic'

// PUT /api/users/[id]/profile - Update user profile (including profile picture and banner)
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    
    const userId = params.id
    const body = await request.json()
    const { 
      profilePicture, 
      bannerImage, 
      name, 
      bio, 
      location, 
      website,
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
      updateData.resumes = resumes
    }

    // Update the user
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true }
    ).select('name email bio location website profilePicture bannerImage skills projects experience education openSourceContributions resumes createdAt authId isProfessional followers following savedPosts')

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser
    })
  } catch (error) {
    console.error('Error updating profile:', error)
    return NextResponse.json(
      { error: 'Failed to update profile' },
      { status: 500 }
    )
  }
}
