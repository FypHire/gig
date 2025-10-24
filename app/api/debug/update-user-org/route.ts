import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../lib/mongodb'
import User from '../../../../models/User'

// POST /api/debug/update-user-org - Manually update user with organization details
export async function POST(request: NextRequest) {
  try {
    await connectDB()
    
    const body = await request.json()
    const { userId, organizationId, organizationName } = body
    
    if (!userId || !organizationId || !organizationName) {
      return NextResponse.json(
        { error: 'User ID, organization ID, and organization name are required' },
        { status: 400 }
      )
    }
    
    // Find the user
    const user = await User.findById(userId).select('professionalDetails')
    
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }
    
    console.log('Current user professionalDetails:', user.professionalDetails)
    
    // Update user with organization details
    const currentProfessionalDetails = user.professionalDetails || {}
    const updatedProfessionalDetails = {
      ...currentProfessionalDetails,
      organizationId: organizationId,
      organizationName: organizationName,
      organizationStatus: 'active'
    }
    
    console.log('Updated professionalDetails:', updatedProfessionalDetails)
    
    const updateResult = await User.findByIdAndUpdate(
      userId,
      {
        $set: {
          professionalDetails: updatedProfessionalDetails
        }
      },
      { new: true }
    )
    
    console.log('Update result:', updateResult)
    
    // Verify the update
    const updatedUser = await User.findById(userId).select('professionalDetails')
    console.log('Verification - Updated user professionalDetails:', updatedUser?.professionalDetails)
    
    return NextResponse.json({
      success: true,
      message: 'User updated with organization details',
      data: {
        organizationId: updatedUser?.professionalDetails?.organizationId,
        organizationName: updatedUser?.professionalDetails?.organizationName,
        organizationStatus: updatedUser?.professionalDetails?.organizationStatus
      }
    })
    
  } catch (error) {
    console.error('Error updating user with organization details:', error)
    return NextResponse.json(
      { error: 'Failed to update user with organization details' },
      { status: 500 }
    )
  }
}
