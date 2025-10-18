import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../lib/mongodb'
import Admin from '../../../../models/Admin'

export async function POST(request: NextRequest) {
  try {
    await connectDB()
    
    const { email } = await request.json()
    
    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }
    
    // Check if user is admin
    const admin = await Admin.findOne({ email: email.toLowerCase() })
    
    if (admin) {
      return NextResponse.json({ 
        isAdmin: true, 
        permissions: admin.permissions,
        email: admin.email 
      })
    } else {
      return NextResponse.json({ isAdmin: false })
    }
    
  } catch (error) {
    console.error('Error checking admin status:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
