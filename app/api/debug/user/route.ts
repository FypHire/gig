import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../lib/mongodb'
import User from '../../../../models/User'

// GET /api/debug/user - Debug user data
export async function GET(request: NextRequest) {
  try {
    console.log('=== DEBUG USER API ===')
    
    await connectDB()
    console.log('Database connected')
    
    // Get all users
    const users = await User.find({}).select('_id authId email name isProfessional professionalDetails').limit(10)
    console.log('Found users:', users.length)
    
    return NextResponse.json({
      message: 'Debug successful',
      userCount: users.length,
      users: users.map(user => ({
        _id: user._id,
        authId: user.authId,
        email: user.email,
        name: user.name,
        isProfessional: user.isProfessional,
        hasProfessionalDetails: !!user.professionalDetails
      }))
    })
  } catch (error) {
    console.error('Debug API error:', error)
    return NextResponse.json(
      { 
        error: 'Debug failed',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

// POST /api/debug/user - Test user update
export async function POST(request: NextRequest) {
  try {
    console.log('=== DEBUG USER UPDATE TEST ===')
    
    await connectDB()
    console.log('Database connected')
    
    const body = await request.json()
    const { userId } = body
    
    console.log('Testing with userId:', userId)
    
    // Try to find user
    const user = await User.findById(userId).select('_id authId email name')
    console.log('User found:', user)
    
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }
    
    // Try a simple update
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { 
        $set: { 
          'professionalDetails.status': 'pending',
          'professionalDetails.submittedAt': new Date().toISOString()
        }
      },
      { new: true, runValidators: true }
    ).select('name email professionalDetails')
    
    console.log('Update result:', updatedUser)
    
    return NextResponse.json({
      message: 'Update test successful',
      user: updatedUser
    })
  } catch (error) {
    console.error('Debug update error:', error)
    return NextResponse.json(
      { 
        error: 'Debug update failed',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
