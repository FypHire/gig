import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import User from '../../../../../models/User'

// PUT /api/professionals/verify/[id] - Update professional verification status
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()
    
    const { id } = await params
    
    const body = await request.json()
    const { status, reviewedBy } = body
    
    if (!status || !['approved', 'rejected'].includes(status)) {
      return NextResponse.json(
        { error: 'Valid status (approved/rejected) is required' },
        { status: 400 }
      )
    }
    
    const updateData: any = {
      'professionalDetails.status': status,
      'professionalDetails.reviewedAt': new Date().toISOString(),
      ...(reviewedBy && { 'professionalDetails.reviewedBy': reviewedBy })
    }
    
    // If approved, also set isProfessional to true
    if (status === 'approved') {
      updateData.isProfessional = true
    }
    
    // Try to find user by authId first, then by _id as fallback
    let user = await User.findOneAndUpdate(
      { authId: params.id },
      updateData,
      { new: true, runValidators: true }
    ).select('name email professionalDetails isProfessional')
    
    // If user not found by authId, try by _id (for existing users)
    if (!user) {
      console.log('User not found with authId, trying _id:', params.id)
      user = await User.findOneAndUpdate(
        { _id: params.id },
        updateData,
        { new: true, runValidators: true }
      ).select('name email professionalDetails isProfessional')
    }
    
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }
    
    // If approved, create PropelAuth organization
    if (status === 'approved' && user.professionalDetails?.companyName) {
      try {
        console.log('Creating organization for approved professional:', user.professionalDetails.companyName)
        
        console.log('Calling organization creation API with:', {
          userId: user._id,
          organizationName: user.professionalDetails.companyName,
          userEmail: user.email
        });
        
        const orgResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/organizations/create`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            userId: user._id, // Use the MongoDB _id, not the authId
            organizationName: user.professionalDetails.companyName,
            userEmail: user.email
          })
        })
        
        console.log('Organization creation API response status:', orgResponse.status);
        
        if (orgResponse.ok) {
          const orgData = await orgResponse.json()
          console.log('Organization created successfully:', orgData)
          
          // Organization document is created in the organizations/create route
          // User's professionalDetails.organizationId is also updated there
          // No need to update here as the organization/create API handles it
          console.log('Organization and user reference updated by organizations/create API')
        } else {
          const errorText = await orgResponse.text()
          console.error('Failed to create organization:', errorText)
        }
      } catch (orgError) {
        console.error('Error creating organization:', orgError)
        // Don't fail the verification if organization creation fails
      }
    }
    
    return NextResponse.json({
      message: `Professional verification ${status} successfully`,
      user
    })
  } catch (error) {
    console.error('Error updating professional verification:', error)
    return NextResponse.json(
      { error: 'Failed to update professional verification' },
      { status: 500 }
    )
  }
}