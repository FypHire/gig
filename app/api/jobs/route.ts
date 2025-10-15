import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../lib/mongodb'
import JobPost from '../../../models/JobPost'

// GET /api/jobs - Get all job posts with filtering and search
export async function GET(request: NextRequest) {
  try {
    await connectDB()
    
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search')
    const jobType = searchParams.get('jobType')
    const location = searchParams.get('location')
    const isActive = searchParams.get('isActive')
    const postedBy = searchParams.get('postedBy')
    const limit = parseInt(searchParams.get('limit') || '10')
    const page = parseInt(searchParams.get('page') || '1')
    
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
    
    const jobs = await JobPost.find(query)
      .populate('postedBy', 'name email isProfessional')
      .select('-__v')
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 })
      .lean()
    
    const total = await JobPost.countDocuments(query)
    
    return NextResponse.json({
      jobs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching jobs:', error)
    return NextResponse.json(
      { error: 'Failed to fetch jobs' },
      { status: 500 }
    )
  }
}

// POST /api/jobs - Create a new job post
export async function POST(request: NextRequest) {
  try {
    await connectDB()
    
    const body = await request.json()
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
      commentsEnabled
    } = body
    
    const jobPost = new JobPost({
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
    })
    
    await jobPost.save()
    
    const populatedJob = await JobPost.findById(jobPost._id)
      .populate('postedBy', 'name email isProfessional')
      .select('-__v')
      .lean()
    
    return NextResponse.json({
      message: 'Job post created successfully',
      job: populatedJob
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating job post:', error)
    return NextResponse.json(
      { error: 'Failed to create job post' },
      { status: 500 }
    )
  }
}