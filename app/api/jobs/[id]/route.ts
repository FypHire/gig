import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../lib/mongodb'
import JobPost from '../../../../models/JobPost'

// GET /api/jobs/[id] - Get a specific job post
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()
    
    const { id } = await params
    const job = await JobPost.findById(id)
      .populate('postedBy', 'name email isProfessional professionalDetails')
      .populate('applicants', 'name email bio')
      .lean() as any
    
    if (!job) {
      return NextResponse.json(
        { error: 'Job post not found' },
        { status: 404 }
      )
    }
    
    // Ensure these fields are always included in the response, even if empty
    const jobData = {
      ...job,
      interviewRounds: job.interviewRounds ?? 0,
      roundDetails: job.roundDetails ?? [],
      customQuestions: job.customQuestions ?? [],
      likeCount: typeof job.likeCount === 'number' ? job.likeCount : 0,
      commentCount: typeof job.commentCount === 'number' ? job.commentCount : 0
    }
    
    // Debug log to check if customQuestions are present
    console.log('=== GET /api/jobs/[id] ===')
    console.log('Job fetched - ID:', params.id)
    console.log('Custom questions:', JSON.stringify(jobData.customQuestions, null, 2))
    console.log('Custom questions type:', typeof jobData.customQuestions)
    console.log('Custom questions is array?', Array.isArray(jobData.customQuestions))
    console.log('Custom questions length:', jobData.customQuestions?.length)
    console.log('Interview rounds:', jobData.interviewRounds)
    console.log('Round details:', JSON.stringify(jobData.roundDetails, null, 2))
    
    return NextResponse.json({ job: jobData })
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
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()
    
    const { id } = await params
    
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
      commentsEnabled,
      interviewRounds,
      roundDetails,
      customQuestions
    } = body
    
    const updateData: any = {}
    if (title) updateData.title = title
    if (shortDescription) updateData.shortDescription = shortDescription
    if (detailedDescription) updateData.detailedDescription = detailedDescription
    if (jobType) updateData.jobType = jobType
    if (tags) updateData.tags = tags
    if (salary !== undefined) updateData.salary = salary
    if (location !== undefined) updateData.location = location
    if (skillsRequired) updateData.skillsRequired = skillsRequired
    if (company !== undefined) updateData.company = company
    if (hashtags) updateData.hashtags = hashtags
    if (isActive !== undefined) updateData.isActive = isActive
    if (commentsEnabled !== undefined) updateData.commentsEnabled = commentsEnabled
    if (interviewRounds !== undefined) updateData.interviewRounds = interviewRounds
    if (roundDetails !== undefined) updateData.roundDetails = roundDetails
    if (customQuestions !== undefined) updateData.customQuestions = customQuestions
    
    const job = await JobPost.findByIdAndUpdate(
      params.id,
      updateData,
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
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()
    
    const { id } = await params
    const job = await JobPost.findByIdAndDelete(id)
    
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