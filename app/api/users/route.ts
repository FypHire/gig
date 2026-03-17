import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../lib/mongodb'
import User from '../../../models/User'

export const dynamic = 'force-dynamic'

// GET /api/users - Get all users or search users
export async function GET(request: NextRequest) {
  try {
    await connectDB()
    
    const search = request.nextUrl.searchParams.get('search')
    const isProfessional = request.nextUrl.searchParams.get('isProfessional')
    const limit = parseInt(request.nextUrl.searchParams.get('limit') || '10')
    const page = parseInt(request.nextUrl.searchParams.get('page') || '1')
    
    let query: any = {}
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ]
    }
    
    if (isProfessional !== null) {
      query.isProfessional = isProfessional === 'true'
    }
    
    const skip = (page - 1) * limit
    
    const users = await User.find(query)
      .select('name email username profilePicture isProfessional professionalDetails.designation professionalDetails.organizationId professionalDetails.organizationName location bio createdAt')
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 })
      .lean()
    
    const total = await User.countDocuments(query)
    
    return NextResponse.json({
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching users:', error)
    return NextResponse.json(
      { error: 'Failed to fetch users' },
      { status: 500 }
    )
  }
}

// POST /api/users - Create a new user
export async function POST(request: NextRequest) {
  try {
    await connectDB()
    
    const body = await request.json()
    const { authId, name, email, bio, isProfessional, professionalDetails } = body
    
    // Check if user already exists
    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      )
    }
    
    const user = new User({
      authId: authId || email, // Use provided authId or fallback to email
      name,
      email,
      bio,
      isProfessional: isProfessional || false,
      professionalDetails: professionalDetails || undefined
    })
    
    await user.save()
    
    return NextResponse.json({
      message: 'User created successfully',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        bio: user.bio,
        isProfessional: user.isProfessional,
        professionalDetails: user.professionalDetails,
        createdAt: user.createdAt
      }
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating user:', error)
    return NextResponse.json(
      { error: 'Failed to create user' },
      { status: 500 }
    )
  }
}