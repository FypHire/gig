import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import JobPost from '../../../../../models/JobPost'

// POST /api/jobs/[id]/apply - Apply to a job
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    
    const body = await request.json()
    const { userId } = body
    
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }
    
    const job = await JobPost.findById(params.id)
    
    if (!job) {
      return NextResponse.json(
        { error: 'Job post not found' },
        { status: 404 }
      )
    }
    
    // Check if user has already applied
    if (job.applicants?.includes(userId)) {
      return NextResponse.json(
        { error: 'You have already applied to this job' },
        { status: 400 }
      )
    }
    
    // Add user to applicants
    job.applicants = job.applicants || []
    job.applicants.push(userId)
    await job.save()
    
    return NextResponse.json({
      message: 'Application submitted successfully',
      applicantsCount: job.applicants.length
    })
  } catch (error) {
    console.error('Error applying to job:', error)
    return NextResponse.json(
      { error: 'Failed to apply to job' },
      { status: 500 }
    )
  }
}