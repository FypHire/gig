import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../lib/mongodb'
import JobPost from '../../../models/JobPost'
import Organization from '../../../models/Organization'
import errorLogger from '../../utils/errorLogger'

export const dynamic = 'force-dynamic'

// GET /api/jobs - Get all job posts with filtering and search
export async function GET(request: NextRequest) {
  try {
    await connectDB()
    
    const search = request.nextUrl.searchParams.get('search')
    const jobType = request.nextUrl.searchParams.get('jobType')
    const location = request.nextUrl.searchParams.get('location')
    const isActive = request.nextUrl.searchParams.get('isActive')
    const postedBy = request.nextUrl.searchParams.get('postedBy')
    const limit = parseInt(request.nextUrl.searchParams.get('limit') || '10')
    const page = parseInt(request.nextUrl.searchParams.get('page') || '1')
    
    let query: any = {}
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { shortDescription: { $regex: search, $options: 'i' } },
        { detailedDescription: { $regex: search, $options: 'i' } },
        { skillsRequired: { $in: [new RegExp(search, 'i')] } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ]
    }
    
    if (jobType) {
      query.jobType = jobType
    }
    
    if (location) {
      query.location = { $regex: location, $options: 'i' }
    }
    
    if (isActive !== null) {
      query.isActive = isActive === 'true'
    }
    
    if (postedBy) {
      query.postedBy = postedBy
    }
    
    const skip = (page - 1) * limit
    
    // Optimized query with selective field projection
    const jobs = await JobPost.find(query)
      .populate('postedBy', 'name email isProfessional profilePicture professionalDetails.designation professionalDetails.organizationId professionalDetails.organizationName')
      .select('postedBy title shortDescription detailedDescription jobType tags salary location skillsRequired company hashtags matchPercentage commentsEnabled applicationCount likeCount commentCount interviewRounds roundDetails customQuestions isActive createdAt')
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 })
      .lean()

    // Fetch org info for professional posters
    const orgIds = new Set<string>()
    jobs.forEach((job: any) => {
      if (job.postedBy?.isProfessional && job.postedBy?.professionalDetails?.organizationId) {
        orgIds.add(job.postedBy.professionalDetails.organizationId)
      }
    })
    let orgsMap = new Map()
    if (orgIds.size > 0) {
      const orgs = await Organization.find({ organizationId: { $in: Array.from(orgIds) } })
        .select('organizationId slug name profilePicture').lean()
      orgs.forEach((org: any) => orgsMap.set(org.organizationId, org))
    }

    // Ensure likeCount and commentCount are always numbers (default to 0 if missing)
    jobs.forEach((job: any) => {
      job.likeCount = typeof job.likeCount === 'number' ? job.likeCount : 0
      job.commentCount = typeof job.commentCount === 'number' ? job.commentCount : 0
      // Attach org info
      if (job.postedBy?.isProfessional && job.postedBy?.professionalDetails?.organizationId) {
        const org = orgsMap.get(job.postedBy.professionalDetails.organizationId)
        if (org) job.postedByOrganization = org
      }
    })
    
    // Use estimatedDocumentCount for better performance when no filters
    const total = Object.keys(query).length > 0 
      ? await JobPost.countDocuments(query)
      : await JobPost.estimatedDocumentCount()
    
    const response = NextResponse.json({
      jobs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
    
    // Add caching headers for GET requests (5 minutes)
    response.headers.set('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600')
    
    return response
  } catch (error) {
    console.error('Error fetching jobs:', error)
    errorLogger.logError('Failed to fetch jobs', error, undefined, '/api/jobs')
    return NextResponse.json(
      { error: 'Failed to fetch jobs' },
      { status: 500 }
    )
  }
}

// POST /api/jobs - Create a new job post
export async function POST(request: NextRequest) {
  let body: any = {}
  
  try {
    await connectDB()
    body = await request.json()
    const {
      postedBy,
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
      commentsEnabled,
      interviewRounds,
      roundDetails,
      customQuestions
    } = body
    
    // Debug: Log what we're receiving
    console.log('=== Creating Job Post ===')
    console.log('Interview rounds received:', interviewRounds)
    console.log('Round details received:', JSON.stringify(roundDetails, null, 2))
    console.log('Custom questions received:', JSON.stringify(customQuestions, null, 2))
    
    // Prepare the job post data
    const jobPostData: any = {
      postedBy,
      title,
      shortDescription,
      detailedDescription,
      jobType,
      tags: tags || [],
      salary,
      location,
      skillsRequired: skillsRequired || [],
      company,
      hashtags: hashtags || [],
      commentsEnabled: commentsEnabled !== false
    }
    
    // Explicitly set these fields even if they're empty
    if (interviewRounds !== undefined && interviewRounds !== null) {
      jobPostData.interviewRounds = interviewRounds
    } else {
      jobPostData.interviewRounds = 0
    }
    
    if (roundDetails !== undefined && roundDetails !== null && Array.isArray(roundDetails)) {
      jobPostData.roundDetails = roundDetails
    } else {
      jobPostData.roundDetails = []
    }
    
    if (customQuestions !== undefined && customQuestions !== null && Array.isArray(customQuestions)) {
      jobPostData.customQuestions = customQuestions
    } else {
      jobPostData.customQuestions = []
    }
    
    // Debug: Log what we're saving
    console.log('Job post data before creating:')
    console.log('  interviewRounds:', jobPostData.interviewRounds)
    console.log('  roundDetails:', JSON.stringify(jobPostData.roundDetails, null, 2))
    console.log('  customQuestions:', JSON.stringify(jobPostData.customQuestions, null, 2))
    console.log('  Full jobPostData:', JSON.stringify(jobPostData, null, 2))
    
    let jobPost
    try {
      // Use create() instead of new + save() to ensure all fields are saved
      jobPost = await JobPost.create(jobPostData)
      console.log('✓ Job post created successfully with ID:', jobPost._id)
    } catch (createError) {
      console.error('✗ Error creating job post:', createError)
      if (createError instanceof Error) {
        console.error('Error message:', createError.message)
        console.error('Error stack:', createError.stack)
      }
      throw createError
    }
    
    // Debug: Log what was saved (from the document)
    console.log('=== After Creation ===')
    console.log('Job post ID:', jobPost._id)
    console.log('  interviewRounds (from doc):', jobPost.interviewRounds)
    console.log('  roundDetails (from doc):', JSON.stringify(jobPost.roundDetails, null, 2))
    console.log('  customQuestions (from doc):', JSON.stringify(jobPost.customQuestions, null, 2))
    
    // Verify by fetching from database immediately
    const verifyJob = await JobPost.findById(jobPost._id).lean() as any
    console.log('=== Verification from DB (immediate) ===')
    console.log('  interviewRounds (from DB):', verifyJob?.interviewRounds)
    console.log('  roundDetails (from DB):', JSON.stringify(verifyJob?.roundDetails, null, 2))
    console.log('  customQuestions (from DB):', JSON.stringify(verifyJob?.customQuestions, null, 2))
    console.log('  Full verifyJob keys:', Object.keys(verifyJob || {}))
    
    // Fetch again with populate for response
    const populatedJob = await JobPost.findById(jobPost._id)
      .populate('postedBy', 'name email isProfessional profilePicture professionalDetails.designation professionalDetails.organizationId professionalDetails.organizationName')
      .select('postedBy title shortDescription detailedDescription jobType tags salary location skillsRequired company hashtags matchPercentage commentsEnabled applicationCount likeCount commentCount interviewRounds roundDetails customQuestions isActive createdAt')
      .lean() as any
    
    // Ensure these fields are always included in the response
    if (populatedJob) {
      // Explicitly set these fields from the verified job
      populatedJob.interviewRounds = verifyJob?.interviewRounds ?? jobPostData.interviewRounds ?? 0
      populatedJob.roundDetails = verifyJob?.roundDetails ?? jobPostData.roundDetails ?? []
      populatedJob.customQuestions = verifyJob?.customQuestions ?? jobPostData.customQuestions ?? []
      populatedJob.likeCount = typeof populatedJob.likeCount === 'number' ? populatedJob.likeCount : 0
      populatedJob.commentCount = typeof populatedJob.commentCount === 'number' ? populatedJob.commentCount : 0
      
      console.log('=== Final Response Data ===')
      console.log('  interviewRounds:', populatedJob.interviewRounds)
      console.log('  roundDetails:', JSON.stringify(populatedJob.roundDetails, null, 2))
      console.log('  customQuestions:', JSON.stringify(populatedJob.customQuestions, null, 2))
    }
    
    return NextResponse.json({
      message: 'Job post created successfully',
      job: populatedJob
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating job post:', error)
    
    // Enhanced error handling with specific error messages
    let errorMessage = 'Failed to create job post'
    let statusCode = 500
    
    if (error instanceof Error) {
      if (error.message.includes('shortDescription') && error.message.includes('maxlength')) {
        errorMessage = 'Short description is too long. Please keep it under 200 characters.'
        statusCode = 400
        errorLogger.logWarning('Job post validation failed: shortDescription too long', {
          error: error.message,
          shortDescriptionLength: body.shortDescription?.length
        }, body.postedBy, '/api/jobs')
      } else if (error.message.includes('detailedDescription') && error.message.includes('maxlength')) {
        errorMessage = 'Full description is too long. Please keep it under 2000 characters.'
        statusCode = 400
        errorLogger.logWarning('Job post validation failed: detailedDescription too long', {
          error: error.message,
          detailedDescriptionLength: body.detailedDescription?.length
        }, body.postedBy, '/api/jobs')
      } else if (error.message.includes('validation')) {
        errorMessage = 'Please check all required fields and try again.'
        statusCode = 400
        errorLogger.logWarning('Job post validation failed: missing required fields', {
          error: error.message,
          body: body
        }, body.postedBy, '/api/jobs')
      } else if (error.message.includes('duplicate')) {
        errorMessage = 'A job post with similar details already exists.'
        statusCode = 409
        errorLogger.logWarning('Duplicate job post attempt', {
          error: error.message,
          title: body.title,
          company: body.company
        }, body.postedBy, '/api/jobs')
      } else {
        errorLogger.logError('Unexpected error creating job post', error, body.postedBy, '/api/jobs')
      }
    } else {
      errorLogger.logError('Unknown error creating job post', error, body.postedBy, '/api/jobs')
    }
    
    return NextResponse.json(
      { 
        error: errorMessage,
        details: process.env.NODE_ENV === 'development' ? error : undefined
      },
      { status: statusCode }
    )
  }
}