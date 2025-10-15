import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../lib/mongodb'
import JobPost from '../../../../models/JobPost'

// GET /api/jobs/[id] - Get a specific job post
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    
    const job = await JobPost.findById(params.id)
      .populate('postedBy', 'name email isProfessional professionalDetails')
      .populate('applicants', 'name email bio')
      .select('-__v')
      .lean()
    
    if (!job) {
      return NextResponse.json(
        { error: 'Job post not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({ job })
  } catch (error) {
    console.error('Error fetching job:', error)
    return NextResponse.json(
      { error: 'Failed to fetch job' },
      { status: 500 }
    )
  }
}

// PUT /api/jobs/[id] - Update a specific job post
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    
    const body = await request.json()
    const {
      title,
      shortDescription,
      detailedDescription,
      jobType,
      tags,
      salary,
      location,
      skillsRequired,
      company,
      hashtags,
      isActive,
      commentsEnabled
    } = body
    
    const job = await JobPost.findByIdAndUpdate(
      params.id,
      {
        ...(title && { title }),
        ...(shortDescription && { shortDescription }),
        ...(detailedDescription && { detailedDescription }),
        ...(jobType && { jobType }),
        ...(tags && { tags }),
        ...(salary !== undefined && { salary }),
        ...(location !== undefined && { location }),
        ...(skillsRequired && { skillsRequired }),
        ...(company !== undefined && { company }),
        ...(hashtags && { hashtags }),
        ...(isActive !== undefined && { isActive }),
        ...(commentsEnabled !== undefined && { commentsEnabled })
      },
      { new: true, runValidators: true }
    )
      .populate('postedBy', 'name email isProfessional')
      .select('-__v')
    
    if (!job) {
      return NextResponse.json(
        { error: 'Job post not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      message: 'Job post updated successfully',
      job
    })
  } catch (error) {
    console.error('Error updating job:', error)
    return NextResponse.json(
      { error: 'Failed to update job post' },
      { status: 500 }
    )
  }
}

// DELETE /api/jobs/[id] - Delete a specific job post
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    
    const job = await JobPost.findByIdAndDelete(params.id)
    
    if (!job) {
      return NextResponse.json(
        { error: 'Job post not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      message: 'Job post deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting job:', error)
    return NextResponse.json(
      { error: 'Failed to delete job post' },
      { status: 500 }
    )
  }
}