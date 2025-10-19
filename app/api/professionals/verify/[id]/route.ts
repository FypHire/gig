import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import User from '../../../../../models/User'

// PUT /api/professionals/verify/[id] - Update professional verification status
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    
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
    
    const user = await User.findByIdAndUpdate(
      params.id,
      updateData,
      { new: true, runValidators: true }
    ).select('name email professionalDetails isProfessional')
    
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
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