import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../lib/mongodb'
import User from '../../../../models/User'

// GET /api/users/[id] - Get a specific user
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    
    // Ensure params.id is a string (handle cases where it might be an object)
    const userId = typeof params.id === 'string' ? params.id : String(params.id)
    
    // Validate that userId is not "[object Object]" or empty
    if (!userId || userId === '[object Object]' || userId.trim() === '') {
      return NextResponse.json(
        { error: 'Invalid user ID' },
        { status: 400 }
      )
    }
    
    // Try to find user by authId first, then by _id as fallback
    let user = await User.findOne({ authId: userId })
      .select('-__v')
      .lean()
    
    // If user not found by authId, try by _id (for existing users)
    if (!user) {
      console.log('User not found with authId, trying _id:', userId)
      user = await User.findOne({ _id: userId })
        .select('-__v')
        .lean()
    }
    
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({ user })
  } catch (error) {
    console.error('Error fetching user:', error)
    return NextResponse.json(
      { error: 'Failed to fetch user' },
      { status: 500 }
    )
  }
}

// PUT /api/users/[id] - Update a specific user
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    
    // Ensure params.id is a string (handle cases where it might be an object)
    const userId = typeof params.id === 'string' ? params.id : String(params.id)
    
    // Validate that userId is not "[object Object]" or empty
    if (!userId || userId === '[object Object]' || userId.trim() === '') {
      return NextResponse.json(
        { error: 'Invalid user ID' },
        { status: 400 }
      )
    }
    
    const body = await request.json()
    const { name, bio, isProfessional, professionalDetails } = body
    
    // Try to find user by authId first, then by _id as fallback
    let user = await User.findOneAndUpdate(
      { authId: userId },
      {
        ...(name && { name }),
        ...(bio !== undefined && { bio }),
        ...(isProfessional !== undefined && { isProfessional }),
        ...(professionalDetails && { professionalDetails })
      },
      { new: true, runValidators: true }
    ).select('-__v')
    
    // If user not found by authId, try by _id (for existing users)
    if (!user) {
      console.log('User not found with authId, trying _id:', userId)
      user = await User.findOneAndUpdate(
        { _id: userId },
        {
          ...(name && { name }),
          ...(bio !== undefined && { bio }),
          ...(isProfessional !== undefined && { isProfessional }),
          ...(professionalDetails && { professionalDetails })
        },
        { new: true, runValidators: true }
      ).select('-__v')
    }
    
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      message: 'User updated successfully',
      user
    })
  } catch (error) {
    console.error('Error updating user:', error)
    return NextResponse.json(
      { error: 'Failed to update user' },
      { status: 500 }
    )
  }
}

// DELETE /api/users/[id] - Delete a specific user
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    
    // Ensure params.id is a string (handle cases where it might be an object)
    const userId = typeof params.id === 'string' ? params.id : String(params.id)
    
    // Validate that userId is not "[object Object]" or empty
    if (!userId || userId === '[object Object]' || userId.trim() === '') {
      return NextResponse.json(
        { error: 'Invalid user ID' },
        { status: 400 }
      )
    }
    
    // Try to find user by authId first, then by _id as fallback
    let user = await User.findOneAndDelete({ authId: userId })
    
    // If user not found by authId, try by _id (for existing users)
    if (!user) {
      console.log('User not found with authId, trying _id:', userId)
      user = await User.findOneAndDelete({ _id: userId })
    }
    
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      message: 'User deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting user:', error)
    return NextResponse.json(
      { error: 'Failed to delete user' },
      { status: 500 }
    )
  }
}