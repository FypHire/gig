import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import College from '@/models/College'

export const dynamic = 'force-dynamic'

// GET - Fetch all unique cities (optionally filtered by state)
export async function GET(request: NextRequest) {
  try {
    await dbConnect()

    const { searchParams } = new URL(request.url)
    const state = searchParams.get('state')

    let cities
    if (state) {
      cities = await College.distinct('city', { state })
    } else {
      cities = await College.distinct('city')
    }
    
    return NextResponse.json({
      success: true,
      data: cities.sort()
    })

  } catch (error: any) {
    console.error('Error fetching cities:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch cities' },
      { status: 500 }
    )
  }
}
