import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import College from '@/models/College'

// GET - Fetch all unique states
export async function GET(request: NextRequest) {
  try {
    await dbConnect()

    const states = await College.distinct('state')
    
    return NextResponse.json({
      success: true,
      data: states.sort()
    })

  } catch (error: any) {
    console.error('Error fetching states:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch states' },
      { status: 500 }
    )
  }
}
