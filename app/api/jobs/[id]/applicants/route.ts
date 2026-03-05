import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import JobPost from '../../../../../models/JobPost'
import User from '../../../../../models/User'
import Notification from '../../../../../models/Notification'
import errorLogger from '../../../../utils/errorLogger'

// GET /api/jobs/[id]/applicants - Get all applicants for a specific job
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()
    
    const { id: jobId } = await params
    
    // Find the job and get applicants with all necessary fields
    const job = await JobPost.findById(jobId)
      .select('title company applicants interviewRounds roundDetails customQuestions')
      .lean()
    
    if (!job) {
      errorLogger.logWarning('Job not found', { jobId }, undefined, `/api/jobs/${jobId}/applicants`)
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      )
    }
    
    // Transform applicants data - applicants are already stored as objects with all data
    const applicants = ((job as any).applicants || []).map((applicant: any) => ({
      userId: applicant.userId,
      name: applicant.name,
      email: applicant.email,
      phone: applicant.phone,
      bio: applicant.bio,
      appliedAt: applicant.appliedAt,
      status: applicant.status,
      resume: applicant.resume,
      coverLetter: applicant.coverLetter,
      experience: applicant.experience,
      currentRound: applicant.currentRound || 0,
      roundStatuses: applicant.roundStatuses || [],
      nextRoundDate: applicant.nextRoundDate || null,
      customQuestionAnswers: applicant.customQuestionAnswers || {}
    }))
    
    return NextResponse.json({
      success: true,
      applicants,
      jobTitle: (job as any).title,
      company: (job as any).company || 'Unknown Company',
      totalApplicants: applicants.length,
      interviewRounds: (job as any).interviewRounds || 0,
      roundDetails: (job as any).roundDetails || [],
      customQuestions: (job as any).customQuestions || []
    })
  } catch (error) {
    console.error('Error fetching job applicants:', error)
    errorLogger.logError('Failed to fetch job applicants', error, undefined, `/api/jobs/${params.id}/applicants`)
    return NextResponse.json(
      { error: 'Failed to fetch applicants' },
      { status: 500 }
    )
  }
}

// PUT /api/jobs/[id]/applicants - Update applicant status or round information
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()
    
    const { id: jobId } = await params
    const body = await request.json()
    const { applicantId, status, roundUpdate, nextRoundDate } = body
    
    if (!applicantId) {
      return NextResponse.json(
        { error: 'Applicant ID is required' },
        { status: 400 }
      )
    }
    
    // Update the applicant status in the job
    const job = await JobPost.findById(jobId)
    if (!job) {
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      )
    }
    
    // Find and update the specific applicant
    const applicantIndex = job.applicants.findIndex(
      (app: any) => app.userId.toString() === applicantId
    )
    
    if (applicantIndex === -1) {
      return NextResponse.json(
        { error: 'Applicant not found' },
        { status: 404 }
      )
    }
    
    const applicant = job.applicants[applicantIndex]
    const oldStatus = applicant.status // Save old status before updating
    
    // Update status if provided
    if (status) {
      applicant.status = status
    }
    
    // Update round information if provided
    if (roundUpdate) {
      const { roundNumber, roundStatus, scheduledDate, notes } = roundUpdate
      
      if (!applicant.roundStatuses) {
        applicant.roundStatuses = []
      }
      
      const roundIndex = applicant.roundStatuses.findIndex(
        (r: any) => r.roundNumber === roundNumber
      )
      
      if (roundIndex !== -1) {
        if (roundStatus) applicant.roundStatuses[roundIndex].status = roundStatus
        if (scheduledDate) applicant.roundStatuses[roundIndex].scheduledDate = scheduledDate
        if (notes !== undefined) applicant.roundStatuses[roundIndex].notes = notes
        if (roundStatus === 'completed') {
          applicant.roundStatuses[roundIndex].completedDate = new Date().toISOString()
        }
      } else {
        // Create new round status entry
        const roundDetail = (job as any).roundDetails?.find((r: any) => r.roundNumber === roundNumber)
        applicant.roundStatuses.push({
          roundNumber,
          roundName: roundDetail?.roundName || `Round ${roundNumber}`,
          status: roundStatus || 'pending',
          scheduledDate: scheduledDate || null,
          completedDate: roundStatus === 'completed' ? new Date().toISOString() : null,
          notes: notes || null
        })
      }
      
      // Update current round
      if (roundStatus === 'shortlisted' || roundStatus === 'completed') {
        applicant.currentRound = Math.max(applicant.currentRound || 0, roundNumber)
      }
      
      // Automatically update application status based on round status
      if (roundStatus === 'completed' || roundStatus === 'shortlisted') {
        // If any round is completed or shortlisted, update status to 'reviewed'
        if (applicant.status === 'pending') {
          applicant.status = 'reviewed'
        }
      } else if (roundStatus === 'rejected') {
        // If a round is rejected, update status to 'rejected'
        applicant.status = 'rejected'
      }
    }
    
    // Update next round date
    if (nextRoundDate !== undefined) {
      applicant.nextRoundDate = nextRoundDate
    }
    
    await job.save()
    
    // Create notification for the applicant when status changes
    try {
      const finalStatus = status || applicant.status
      if (finalStatus && applicant.userId && applicant.userId.toString() !== job.postedBy?.toString()) {
        // Only notify if status actually changed
        if (finalStatus !== oldStatus) {
          await Notification.create({
            userId: applicant.userId.toString(),
            type: 'application_update',
            title: 'Application Update',
            message: `Your application for ${(job as any).title} has been ${finalStatus}`,
            actionUrl: `/dashboard?tab=jobs&jobId=${jobId}`,
            metadata: {
              jobId: jobId,
              applicationId: applicantId,
              fromUserId: job.postedBy?.toString()
            },
            read: false
          })
        }
      }
    } catch (notificationError) {
      // Log error but don't fail the update
      console.error('Error creating application update notification:', notificationError)
    }
    
    errorLogger.logInfo('Applicant updated', {
      jobId,
      applicantId,
      status,
      roundUpdate
    }, undefined, `/api/jobs/${jobId}/applicants`)
    
    return NextResponse.json({
      success: true,
      message: 'Applicant updated successfully'
    })
  } catch (error) {
    console.error('Error updating applicant:', error)
    errorLogger.logError('Failed to update applicant', error, undefined, `/api/jobs/${params.id}/applicants`)
    return NextResponse.json(
      { error: 'Failed to update applicant' },
      { status: 500 }
    )
  }
}
