import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../lib/mongodb'
import User from '../../../../models/User'
import mongoose from 'mongoose'

export const dynamic = 'force-dynamic'

// POST /api/professionals/verify - Submit professional verification request
export async function POST(request: NextRequest) {
  try {
    console.log('=== PROFESSIONAL VERIFICATION API START ===')
    console.log('Request URL:', request.url)
    console.log('Request method:', request.method)
    
    await connectDB()
    console.log('Database connected successfully')
    
    const body = await request.json()
    console.log('Professional verification request body:', JSON.stringify(body, null, 2))
    
    const { userId, professionalDetails } = body
    
    if (!userId || !professionalDetails) {
      console.log('Missing required fields:', { userId: !!userId, professionalDetails: !!professionalDetails })
      return NextResponse.json(
        { error: 'User ID and professional details are required' },
        { status: 400 }
      )
    }
    
    const { companyName, designation, proofLink, companyWebsite, companyEmail, description } = professionalDetails
    
    console.log('Extracted professional details:', {
      companyName,
      designation,
      proofLink,
      companyWebsite,
      companyEmail,
      description
    })
    
    if (!companyName || !designation || !proofLink) {
      console.log('Missing required professional details:', { 
        companyName: !!companyName, 
        designation: !!designation, 
        proofLink: !!proofLink 
      })
      return NextResponse.json(
        { error: 'Company name, designation, and proof link are required' },
        { status: 400 }
      )
    }
    
    console.log('Updating user with professional details:', { userId, professionalDetails })
    
    // Validate ObjectId format
    const isValidObjectId = mongoose.Types.ObjectId.isValid(userId)
    console.log('Is valid ObjectId:', isValidObjectId)
    
    // Try to find user by _id first (MongoDB ObjectId), then by authId as fallback
    console.log('Attempting to find user by _id:', userId)
    let user = await User.findOneAndUpdate(
      { _id: userId },
      {
        professionalDetails: {
          companyName,
          designation,
          proofLink,
          companyWebsite: companyWebsite || undefined,
          companyEmail: companyEmail || undefined,
          description: description || undefined,
          status: 'pending',
          submittedAt: new Date().toISOString()
        }
      },
      { new: true, runValidators: true }
    ).select('name email professionalDetails')
    
    console.log('User found by _id:', user ? 'YES' : 'NO')
    
    // If user not found by _id, try by authId (for PropelAuth users)
    if (!user) {
      console.log('User not found with _id, trying authId:', userId)
      user = await User.findOneAndUpdate(
        { authId: userId },
        {
          professionalDetails: {
            companyName,
            designation,
            proofLink,
            companyWebsite: companyWebsite || undefined,
            companyEmail: companyEmail || undefined,
            description: description || undefined,
            status: 'pending',
            submittedAt: new Date().toISOString()
          }
        },
        { new: true, runValidators: true }
      ).select('name email professionalDetails')
      
      console.log('User found by authId:', user ? 'YES' : 'NO')
    }
    
    if (!user) {
      console.log('User not found with ID:', userId)
      console.log('Available users in database:')
      const allUsers = await User.find({}).select('_id authId email name').limit(5)
      console.log('Sample users:', allUsers)
      return NextResponse.json(
        { error: 'User not found. Please ensure you are logged in and try again.' },
        { status: 404 }
      )
    }
    
    console.log('Professional verification submitted successfully for user:', user._id)
    
    return NextResponse.json({
      message: 'Professional verification submitted successfully',
      user
    })
  } catch (error) {
    console.error('=== PROFESSIONAL VERIFICATION API ERROR ===')
    console.error('Error type:', typeof error)
    console.error('Error message:', error instanceof Error ? error.message : 'Unknown error')
    console.error('Error stack:', error instanceof Error ? error.stack : undefined)
    console.error('Full error object:', error)
    
    // Check if it's a MongoDB error
    if (error && typeof error === 'object' && 'name' in error) {
      console.error('MongoDB error name:', (error as any).name)
      console.error('MongoDB error code:', (error as any).code)
    }
    
    return NextResponse.json(
      { 
        error: 'Failed to submit professional verification',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

// GET /api/professionals/verify - Get pending professional verifications
export async function GET(request: NextRequest) {
  try {
    await connectDB()
    
    const status = request.nextUrl.searchParams.get('status') || 'pending'
    const limit = parseInt(request.nextUrl.searchParams.get('limit') || '10')
    const page = parseInt(request.nextUrl.searchParams.get('page') || '1')
    
    const query: any = {
      'professionalDetails.status': status
    }
    
    const skip = (page - 1) * limit
    
    const professionals = await User.find(query)
      .select('name email professionalDetails createdAt')
      .limit(limit)
      .skip(skip)
      .sort({ 'professionalDetails.submittedAt': -1 })
      .lean()
    
    const total = await User.countDocuments(query)
    
    return NextResponse.json({
      professionals,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching professional verifications:', error)
    return NextResponse.json(
      { error: 'Failed to fetch professional verifications' },
      { status: 500 }
    )
  }
}