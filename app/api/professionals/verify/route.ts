import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../lib/mongodb'
import User from '../../../../models/User'

// POST /api/professionals/verify - Submit professional verification request
export async function POST(request: NextRequest) {
  try {
    await connectDB()
    
    const body = await request.json()
    console.log('Professional verification request body:', body)
    
    const { userId, professionalDetails } = body
    
    if (!userId || !professionalDetails) {
      console.log('Missing required fields:', { userId: !!userId, professionalDetails: !!professionalDetails })
      return NextResponse.json(
        { error: 'User ID and professional details are required' },
        { status: 400 }
      )
    }
    
    const { companyName, designation, proofLink, companyWebsite, companyEmail, description } = professionalDetails
    
    if (!companyName || !designation || !proofLink) {
      console.log('Missing required professional details:', { companyName: !!companyName, designation: !!designation, proofLink: !!proofLink })
      return NextResponse.json(
        { error: 'Company name, designation, and proof link are required' },
        { status: 400 }
      )
    }
    
    console.log('Updating user with professional details:', { userId, professionalDetails })
    
    // Try to find user by authId first, then by _id as fallback
    let user = await User.findOneAndUpdate(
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
    
    // If user not found by authId, try by _id (for existing users)
    if (!user) {
      console.log('User not found with authId, trying _id:', userId)
      user = await User.findOneAndUpdate(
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
    }
    
    if (!user) {
      console.log('User not found with ID:', userId)
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }
    
    console.log('Professional verification submitted successfully for user:', user._id)
    
    return NextResponse.json({
      message: 'Professional verification submitted successfully',
      user
    })
  } catch (error) {
    console.error('Error submitting professional verification:', error)
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    })
    return NextResponse.json(
      { error: 'Failed to submit professional verification' },
      { status: 500 }
    )
  }
}

// GET /api/professionals/verify - Get pending professional verifications
export async function GET(request: NextRequest) {
  try {
    await connectDB()
    
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') || 'pending'
    const limit = parseInt(searchParams.get('limit') || '10')
    const page = parseInt(searchParams.get('page') || '1')
    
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