import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import College from '@/models/College'

// GET - Fetch all colleges with optional search and filters
export async function GET(request: NextRequest) {
  try {
    await dbConnect()

    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const state = searchParams.get('state') || ''
    const city = searchParams.get('city') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')

    // Build query
    const query: any = {}

    // Use hybrid search approach for better results
    if (search) {
      // For short search terms (acronyms, abbreviations), use regex
      // For longer terms, use text search for better performance
      if (search.length <= 4) {
        // Short term - use regex for partial matching (e.g., "IIT", "MIT")
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { city: { $regex: search, $options: 'i' } },
          { state: { $regex: search, $options: 'i' } }
        ]
      } else {
        // Longer term - use text search for better performance
        query.$text = { $search: search }
      }
    }

    if (state) {
      query.state = state
    }

    if (city) {
      query.city = city
    }

    // Get total count
    const total = await College.countDocuments(query)

    // Fetch colleges with pagination
    // If using text search, sort by relevance score, otherwise by name
    const colleges = (search && search.length > 4)
      ? await College.find(query, { score: { $meta: 'textScore' } })
          .sort({ score: { $meta: 'textScore' } })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean()
      : await College.find(query)
          .sort({ name: 1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean()

    return NextResponse.json({
      success: true,
      data: colleges,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })

  } catch (error: any) {
    console.error('Error fetching colleges:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch colleges' },
      { status: 500 }
    )
  }
}

// POST - Add a new college (Admin only)
export async function POST(request: NextRequest) {
  try {
    await dbConnect()

    const body = await request.json()
    const { name, city, state } = body

    // Validate required fields
    if (!name || !city || !state) {
      return NextResponse.json(
        { success: false, error: 'Name, city, and state are required' },
        { status: 400 }
      )
    }

    // Check if college already exists
    const existingCollege = await College.findOne({ name: name.trim() })
    if (existingCollege) {
      return NextResponse.json(
        { success: false, error: 'College with this name already exists' },
        { status: 409 }
      )
    }

    // Create new college
    const college = await College.create({
      name: name.trim(),
      city: city.trim(),
      state: state.trim()
    })

    return NextResponse.json({
      success: true,
      data: college,
      message: 'College added successfully'
    }, { status: 201 })

  } catch (error: any) {
    console.error('Error adding college:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to add college' },
      { status: 500 }
    )
  }
}
