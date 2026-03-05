import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import JobPost from '../../../../../models/JobPost'
import User from '../../../../../models/User'
import Notification from '../../../../../models/Notification'
import { ObjectId } from 'mongodb'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()
    
    const { id } = await params
    const { userId, userDetails } = await request.json()
    
    if (!userId || !userDetails) {
      return NextResponse.json(
        { error: 'User ID and details are required' },
        { status: 400 }
      )
    }
    
    // Find the job
    const job = await JobPost.findById(id)
    
    if (!job) {
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      )
    }
    
    
    // Check if user already applied
    const existingApplication = job.applicants.find(
      (applicant: any) => applicant.userId === userId
    )
    
    if (existingApplication) {
      return NextResponse.json(
        { error: 'You have already applied for this job' },
        { status: 400 }
      )
    }
    
    // Initialize round statuses if job has interview rounds
    const roundStatuses = []
    if (job.interviewRounds && job.interviewRounds > 0 && job.roundDetails) {
      for (let i = 1; i <= job.interviewRounds; i++) {
        const roundDetail = job.roundDetails.find((r: any) => r.roundNumber === i)
        roundStatuses.push({
          roundNumber: i,
          roundName: roundDetail?.roundName || `Round ${i}`,
          status: 'pending',
          scheduledDate: null,
          completedDate: null,
          notes: null
        })
      }
    }

    // Add application to job
    const application = {
      userId,
      name: userDetails.name,
      email: userDetails.email,
      appliedAt: new Date().toISOString(),
      status: 'pending',
      resume: userDetails.resume || null,
      coverLetter: userDetails.coverLetter || null,
      phone: userDetails.phone || null,
      experience: userDetails.experience || null,
      currentRound: 0,
      roundStatuses: roundStatuses,
      nextRoundDate: null,
      customQuestionAnswers: userDetails.customQuestionAnswers || {}
    }
    
    // Use Mongoose with raw query to bypass schema validation
    
    try {
      // Use Mongoose's bulkWrite method to bypass schema validation
      const updateResult = await JobPost.collection.bulkWrite([
        {
          updateOne: {
            filter: { _id: new ObjectId(params.id) },
            update: {
              $push: { applicants: application },
              $inc: { applicationCount: 1 }
            } as any
          }
        }
      ])
      
      if (updateResult.matchedCount === 0) {
        return NextResponse.json(
          { error: 'Job not found' },
          { status: 404 }
        )
      }
      
      if (updateResult.modifiedCount === 0) {
        return NextResponse.json(
          { error: 'Failed to update job with application' },
          { status: 500 }
        )
      }
      
    } catch (updateError) {
      const errorMessage = updateError instanceof Error ? updateError.message : 'Unknown error'
      return NextResponse.json(
        { error: 'Database update failed', details: errorMessage },
        { status: 500 }
      )
    }
    
    // Create notification for the job poster
    try {
      // Only create notification if the job poster is different from the applicant
      if (job.postedBy && job.postedBy.toString() !== userId) {
        await Notification.create({
          userId: job.postedBy.toString(),
          type: 'job_application',
          title: 'New Job Application',
          message: `${userDetails.name} applied for ${job.title}`,
          actionUrl: `/dashboard?tab=jobs&jobId=${params.id}`,
          metadata: {
            jobId: params.id,
            fromUserId: userId,
            fromUserName: userDetails.name
          },
          read: false
        })
      }
    } catch (notificationError) {
      // Log error but don't fail the application submission
      console.error('Error creating notification:', notificationError)
    }
    
    return NextResponse.json({
      success: true,
      message: 'Application submitted successfully',
      application
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    const errorName = error instanceof Error ? error.name : 'UnknownError'
    const errorStack = error instanceof Error ? error.stack : undefined
    
    return NextResponse.json(
      { 
        error: 'Failed to submit application',
        details: errorMessage,
        type: errorName
      },
      { status: 500 }
    )
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()
    
    const { id } = await params
    const job = await JobPost.findById(id)
      .populate('applicants.userId', 'name email profilePicture')
      .select('applicants')
    
    if (!job) {
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      success: true,
      applicants: job.applicants
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch applications' },
      { status: 500 }
    )
  }
}