import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../lib/mongodb'
import Organization from '../../../models/Organization'

export const dynamic = 'force-dynamic'

// GET /api/organizations - Search organizations
export async function GET(request: NextRequest) {
  try {
    await connectDB()
    
    const search = request.nextUrl.searchParams.get('search')
    const limit = parseInt(request.nextUrl.searchParams.get('limit') || '10')
    const page = parseInt(request.nextUrl.searchParams.get('page') || '1')
    
    let query: any = {
      status: 'active' // Only show active organizations
    }
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { about: { $regex: search, $options: 'i' } },
        { industry: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } }
      ]
    }
    
    const skip = (page - 1) * limit
    
    const organizations = await Organization.find(query)
      .select('name profilePicture about location industry organizationId slug')
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 })
      .lean()
    
    const total = await Organization.countDocuments(query)
    
    return NextResponse.json({
      success: true,
      organizations,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching organizations:', error)
    return NextResponse.json(
      { error: 'Failed to fetch organizations' },
      { status: 500 }
    )
  }
}

