import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../lib/mongodb'
import Admin from '../../../../models/Admin'

export async function POST(request: NextRequest) {
  try {
    // Parse the request body safely
    let email: string
    try {
      const body = await request.json()
      email = body.email
    } catch (parseError) {
      console.error('Error parsing request body:', parseError)
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
    }
    
    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }
    
    await connectDB()
    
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
