import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import Organization from '../../../../../models/Organization'

// GET /api/organizations/slug/[slug] - Get public organization profile by slug
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await connectDB()

    const { slug } = await params
    const organization = await Organization.findOne({
      slug: slug.toLowerCase(),
      status: 'active'
    })
      .populate('ownerId', 'name email profilePicture username')
      .lean()

    if (!organization) {
      return NextResponse.json(
        { error: 'Organization not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      organization
    }, {
      headers: {
        'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=60'
      }
    })
  } catch (error) {
    console.error('Error fetching organization by slug:', error)
    return NextResponse.json(
      { error: 'Failed to fetch organization' },
      { status: 500 }
    )
  }
}
