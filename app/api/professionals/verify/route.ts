import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../lib/mongodb'
import User from '../../../../models/User'

// POST /api/professionals/verify - Submit professional verification request
export async function POST(request: NextRequest) {
  try {
    await connectDB()
    
    const body = await request.json()
    const { userId, professionalDetails } = body
    
    if (!userId || !professionalDetails) {
      return NextResponse.json(
        { error: 'User ID and professional details are required' },
        { status: 400 }
      )
    }
    
    const { companyName, designation, proofLink, companyWebsite, companyEmail } = professionalDetails
    
    if (!companyName || !designation || !proofLink) {
      return NextResponse.json(
        { error: 'Company name, designation, and proof link are required' },
        { status: 400 }
      )
    }
    
    const user = await User.findByIdAndUpdate(
      userId,
      {
        professionalDetails: {
          companyName,
          designation,
          proofLink,
          companyWebsite: companyWebsite || undefined,
          companyEmail: companyEmail || undefined,
          status: 'pending',
          submittedAt: new Date().toISOString()
        }
      },
      { new: true, runValidators: true }
    ).select('name email professionalDetails')
    
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      message: 'Professional verification submitted successfully',
      user
    })
  } catch (error) {
    console.error('Error submitting professional verification:', error)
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