import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import JobPost from '../../../../../models/JobPost'
import errorLogger from '../../../../utils/errorLogger'

export const dynamic = 'force-dynamic'

// GET /api/jobs/[id]/check-application - Check if user has already applied to a job
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()
    
    const { id: jobId } = await params
    const userId = request.nextUrl.searchParams.get('userId')
    
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }
    
    // Find the job and check if user has applied
    const job = await JobPost.findById(jobId)
      .select('applicants')
      .lean()
    
    if (!job) {
      errorLogger.logWarning('Job not found for application check', { jobId, userId }, undefined, `/api/jobs/${jobId}/check-application`)
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      )
    }
    
    // Check if user has already applied
    const existingApplication = ((job as any).applicants || []).find(
      (applicant: any) => applicant.userId === userId
    )
    
    return NextResponse.json({
      hasApplied: !!existingApplication,
      applicationStatus: existingApplication?.status || null
    })
  } catch (error) {
    console.error('Error checking application status:', error)
    errorLogger.logError('Failed to check application status', error, undefined, `/api/jobs/${params.id}/check-application`)
    return NextResponse.json(
      { error: 'Failed to check application status' },
      { status: 500 }
    )
  }
}
