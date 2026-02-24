import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import JobOpening from '@/models/JobOpening'

// GET - Fetch all job openings (with filters)
export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const searchParams = request.nextUrl.searchParams
    const statusParam = searchParams.getAll('status') // Get all status parameters
    const company = searchParams.get('company')
    const jobType = searchParams.get('jobType')
    const limit = parseInt(searchParams.get('limit') || '20')
    const page = parseInt(searchParams.get('page') || '1')
    const skip = (page - 1) * limit

    const query: any = {}

    if (statusParam && statusParam.length > 0) {
      // If multiple statuses provided, use $in operator
      query.status = statusParam.length === 1 ? statusParam[0] : { $in: statusParam }
    } else {
      // By default, only show active and closing-soon for public
      query.status = { $in: ['active', 'closing-soon'] }
    }

    if (company) {
      query.company = new RegExp(company, 'i')
    }

    if (jobType) {
      query.jobType = jobType
    }

    // Optimized query with selective field projection
    const jobOpenings = await JobOpening.find(query)
      .select('title company companyLogo content excerpt featuredImage location jobType salary tags status deadline daysUntilDeadline applyUrl requirements benefits views applications publishedAt createdAt')
      .sort({ publishedAt: -1, createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .lean()

    // Recompute status and daysUntilDeadline based on current date
    const now = new Date()
    const staleIds: string[] = []

    for (const job of jobOpenings as any[]) {
      if (job.deadline) {
        const deadline = new Date(job.deadline)
        const diffTime = deadline.getTime() - now.getTime()
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
        job.daysUntilDeadline = diffDays

        const oldStatus = job.status
        if (diffDays < 0 && job.status !== 'expired') {
          job.status = 'expired'
        } else if (diffDays >= 0 && diffDays <= 7 && job.status === 'active') {
          job.status = 'closing-soon'
        }

        // Track documents that need DB update
        if (job.status !== oldStatus) {
          staleIds.push(job._id)
        }
      }
    }

    // Non-blocking bulk update for stale documents
    if (staleIds.length > 0) {
      const bulkOps = staleIds.map(id => {
        const job = (jobOpenings as any[]).find((j: any) => j._id.toString() === id.toString())
        return {
          updateOne: {
            filter: { _id: id },
            update: { $set: { status: job.status, daysUntilDeadline: job.daysUntilDeadline } }
          }
        }
      })
      JobOpening.bulkWrite(bulkOps).catch((err: any) => console.error('Error updating stale job statuses:', err))
    }

    // Use estimatedDocumentCount when no filters for better performance
    const total = Object.keys(query).length > 0
      ? await JobOpening.countDocuments(query)
      : await JobOpening.estimatedDocumentCount()

    const response = NextResponse.json({
      success: true,
      data: jobOpenings,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    })

    // Add caching headers (5 minutes)
    response.headers.set('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600')

    return response

  } catch (error: any) {
    console.error('Error fetching job openings:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST - Create new job opening (Admin only)
export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const body = await request.json()
    const {
      title,
      company,
      companyLogo,
      content,
      excerpt,
      featuredImage,
      location,
      jobType,
      salary,
      tags,
      status,
      deadline,
      applyUrl,
      contactEmail,
      requirements,
      benefits,
      createdBy
    } = body

    if (!title || !company || !content || !excerpt || !location || !jobType || !createdBy) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const jobOpening = await JobOpening.create({
      title,
      company,
      companyLogo,
      content,
      excerpt,
      featuredImage,
      location,
      jobType,
      salary,
      tags: tags || [],
      status: status || 'draft',
      deadline: deadline ? new Date(deadline) : undefined,
      applyUrl,
      contactEmail,
      requirements: requirements || [],
      benefits: benefits || [],
      createdBy,
      publishedAt: status === 'active' ? new Date() : undefined
    })

    return NextResponse.json({
      success: true,
      message: 'Job opening created successfully',
      data: jobOpening
    })

  } catch (error: any) {
    console.error('Error creating job opening:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
