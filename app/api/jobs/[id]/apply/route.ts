import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import JobPost from '../../../../../models/JobPost'
import User from '../../../../../models/User'
import { ObjectId } from 'mongodb'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    console.log('Job application request for job ID:', params.id)
    await connectDB()
    
    const { userId, userDetails } = await request.json()
    console.log('Request body:', { userId, userDetails })
    
    if (!userId || !userDetails) {
      console.log('Missing required fields')
      return NextResponse.json(
        { error: 'User ID and details are required' },
        { status: 400 }
      )
    }
    
    // Find the job
    const job = await JobPost.findById(params.id)
    
    if (!job) {
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      )
    }
    
    console.log('Job found:', job._id)
    console.log('Current applicants field:', job.applicants)
    console.log('Applicants type:', typeof job.applicants, Array.isArray(job.applicants))
    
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
      experience: userDetails.experience || null
    }
    
    // Use Mongoose with raw query to bypass schema validation
    console.log('Attempting to update job with application:', application)
    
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
        console.log('Update failed - job not found')
        return NextResponse.json(
          { error: 'Job not found' },
          { status: 404 }
        )
      }
      
      if (updateResult.modifiedCount === 0) {
        console.log('Update failed - no changes made')
        return NextResponse.json(
          { error: 'Failed to update job with application' },
          { status: 500 }
        )
      }
      
      console.log('Job updated successfully:', params.id)
    } catch (updateError) {
      console.error('Error updating job:', updateError)
      const errorMessage = updateError instanceof Error ? updateError.message : 'Unknown error'
      return NextResponse.json(
        { error: 'Database update failed', details: errorMessage },
        { status: 500 }
      )
    }
    
    return NextResponse.json({
      success: true,
      message: 'Application submitted successfully',
      application
    })
  } catch (error) {
    console.error('Error submitting application:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    const errorName = error instanceof Error ? error.name : 'UnknownError'
    const errorStack = error instanceof Error ? error.stack : undefined
    
    console.error('Error details:', {
      message: errorMessage,
      stack: errorStack,
      name: errorName
    })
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
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    
    const job = await JobPost.findById(params.id)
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
    console.error('Error fetching applications:', error)
    return NextResponse.json(
      { error: 'Failed to fetch applications' },
      { status: 500 }
    )
  }
}