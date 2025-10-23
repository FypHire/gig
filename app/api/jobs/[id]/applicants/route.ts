import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import JobPost from '../../../../../models/JobPost'
import User from '../../../../../models/User'
import errorLogger from '../../../../utils/errorLogger'

// GET /api/jobs/[id]/applicants - Get all applicants for a specific job
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    
    const jobId = params.id
    
    // Find the job and get applicants
    const job = await JobPost.findById(jobId)
      .select('title company applicants')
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
      experience: applicant.experience
    }))
    
    return NextResponse.json({
      success: true,
      applicants,
      jobTitle: (job as any).title,
      company: (job as any).company || 'Unknown Company',
      totalApplicants: applicants.length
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

// PUT /api/jobs/[id]/applicants/[applicantId] - Update applicant status
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    
    const jobId = params.id
    const body = await request.json()
    const { applicantId, status } = body
    
    if (!applicantId || !status) {
      return NextResponse.json(
        { error: 'Applicant ID and status are required' },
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
    
    job.applicants[applicantIndex].status = status
    await job.save()
    
    errorLogger.logInfo('Applicant status updated', {
      jobId,
      applicantId,
      newStatus: status
    }, undefined, `/api/jobs/${jobId}/applicants`)
    
    return NextResponse.json({
      success: true,
      message: 'Applicant status updated successfully'
    })
  } catch (error) {
    console.error('Error updating applicant status:', error)
    errorLogger.logError('Failed to update applicant status', error, undefined, `/api/jobs/${params.id}/applicants`)
    return NextResponse.json(
      { error: 'Failed to update applicant status' },
      { status: 500 }
    )
  }
}
