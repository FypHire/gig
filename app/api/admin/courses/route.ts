import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Course from '@/models/Course'

// GET - Fetch all courses (admin)
export async function GET(request: NextRequest) {
  try {
    await dbConnect()

    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const category = searchParams.get('category') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    const query: any = {}

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { keywords: { $in: [search.toLowerCase()] } }
      ]
    }

    if (category) {
      query.category = category
    }

    const total = await Course.countDocuments(query)
    const courses = await Course.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean()

    return NextResponse.json({
      success: true,
      data: courses,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error: any) {
    console.error('Error fetching courses:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch courses' },
      { status: 500 }
    )
  }
}

// POST - Add a new course (admin)
export async function POST(request: NextRequest) {
  try {
    await dbConnect()

    const body = await request.json()
    const { videoId, title, description, platform, instructor, channel, level, duration, keywords, category } = body

    if (!videoId || !title || !description || !instructor || !category) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if course already exists
    const existing = await Course.findOne({ videoId })
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'Course with this video ID already exists' },
        { status: 409 }
      )
    }

    // Create course
    const course = await Course.create({
      videoId,
      title,
      description,
      thumbnail: `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
      platform: platform || 'YouTube',
      url: `https://www.youtube.com/watch?v=${videoId}`,
      instructor,
      channel: channel || instructor,
      price: 'Free',
      level: level || 'All Levels',
      duration: duration || 'Full Course',
      keywords: keywords || [],
      category,
      isActive: true
    })

    return NextResponse.json({
      success: true,
      data: course,
      message: 'Course added successfully'
    }, { status: 201 })
  } catch (error: any) {
    console.error('Error adding course:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to add course' },
      { status: 500 }
    )
  }
}
