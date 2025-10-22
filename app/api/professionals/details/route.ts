import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../lib/mongodb'
import User from '../../../../models/User'

// GET /api/professionals/details - Get professional details for organization profile
export async function GET(request: NextRequest) {
  try {
    await connectDB()
    
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }
    
    // Try to find user by authId first, then by _id as fallback
    let user = await User.findOne({ authId: userId })
      .select('name email professionalDetails isProfessional createdAt')
      .lean() as any
    
    // If user not found by authId, try by _id (for existing users)
    if (!user) {
      console.log('User not found with authId, trying _id:', userId)
      user = await User.findOne({ _id: userId })
        .select('name email professionalDetails isProfessional createdAt')
        .lean() as any
    }
    
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }
    
    // Return professional details if they exist
    if (user.professionalDetails) {
      return NextResponse.json({
        success: true,
        professionalDetails: {
          companyName: user.professionalDetails.companyName,
          companyWebsite: user.professionalDetails.companyWebsite,
          designation: user.professionalDetails.designation,
          companyEmail: user.professionalDetails.companyEmail,
          proofLink: user.professionalDetails.proofLink,
          status: user.professionalDetails.status,
          submittedAt: user.professionalDetails.submittedAt,
          reviewedAt: user.professionalDetails.reviewedAt,
          reviewedBy: user.professionalDetails.reviewedBy
        },
        isProfessional: user.isProfessional,
        user: {
          name: user.name,
          email: user.email,
          createdAt: user.createdAt
        }
      })
    }
    
    return NextResponse.json({
      success: true,
      professionalDetails: null,
      isProfessional: user.isProfessional,
      user: {
        name: user.name,
        email: user.email,
        createdAt: user.createdAt
      }
    })
  } catch (error) {
    console.error('Error fetching professional details:', error)
    return NextResponse.json(
      { error: 'Failed to fetch professional details' },
      { status: 500 }
    )
  }
}

// PUT /api/professionals/details - Update professional details
export async function PUT(request: NextRequest) {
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
    
    const { companyName, companyWebsite, designation, companyEmail, description } = professionalDetails
    
    if (!companyName || !designation) {
      return NextResponse.json(
        { error: 'Company name and designation are required' },
        { status: 400 }
      )
    }
    
    const updateData: any = {
      'professionalDetails.companyName': companyName,
      'professionalDetails.designation': designation,
      ...(companyWebsite && { 'professionalDetails.companyWebsite': companyWebsite }),
      ...(companyEmail && { 'professionalDetails.companyEmail': companyEmail }),
      ...(description && { 'professionalDetails.description': description })
    }
    
    // Try to find user by authId first, then by _id as fallback
    let user = await User.findOneAndUpdate(
      { authId: userId },
      updateData,
      { new: true, runValidators: true }
    ).select('name email professionalDetails isProfessional') as any
    
    // If user not found by authId, try by _id (for existing users)
    if (!user) {
      console.log('User not found with authId, trying _id:', userId)
      user = await User.findOneAndUpdate(
        { _id: userId },
        updateData,
        { new: true, runValidators: true }
      ).select('name email professionalDetails isProfessional') as any
    }
    
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      success: true,
      message: 'Professional details updated successfully',
      professionalDetails: user.professionalDetails
    })
  } catch (error) {
    console.error('Error updating professional details:', error)
    return NextResponse.json(
      { error: 'Failed to update professional details' },
      { status: 500 }
    )
  }
}
