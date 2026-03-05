import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import JobPost from '../../../../../models/JobPost'
import User from '../../../../../models/User'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()
    
    const { id: userId } = await params
    
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    // Find all jobs where the user has applied
    const jobsWithApplications = await JobPost.find({
      'applicants.userId': userId
    })
    .select('title company shortDescription jobType location salary createdAt applicants interviewRounds roundDetails customQuestions')
    .lean()

    // Filter to get only the applications for this user
    const userApplications = jobsWithApplications.map(job => {
      const userApplication = job.applicants.find((applicant: any) => applicant.userId === userId)
      return {
        jobId: job._id,
        jobTitle: job.title,
        company: job.company,
        shortDescription: job.shortDescription,
        jobType: job.jobType,
        location: job.location,
        salary: job.salary,
        jobCreatedAt: job.createdAt,
        application: userApplication,
        jobDetails: {
          interviewRounds: job.interviewRounds || 0,
          roundDetails: job.roundDetails || [],
          customQuestions: job.customQuestions || []
        }
      }
    })

    return NextResponse.json({
      success: true,
      applications: userApplications,
      count: userApplications.length
    })
  } catch (error) {
    console.error('Error fetching user applications:', error)
    return NextResponse.json(
      { error: 'Failed to fetch applications' },
      { status: 500 }
    )
  }
}
