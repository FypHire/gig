import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import Organization from '../../../../../models/Organization'

// Helper to strip special characters and convert to slug format
function normalizeSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

// GET /api/organizations/slug/[slug] - Get public organization profile by slug
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await connectDB()

    const { slug } = await params
    const normalizedSlug = normalizeSlug(slug)

    // First try to find by stored slug
    let organization = await Organization.findOne({
      slug: normalizedSlug,
      status: 'active'
    })
      .populate('ownerId', 'name email profilePicture username')
      .lean()

    // If not found by slug, try to find by name-generated slug (for orgs without stored slug)
    if (!organization) {
      // Get all active organizations and check if their name generates a matching slug
      const allOrgs = await Organization.find({ status: 'active' })
        .populate('ownerId', 'name email profilePicture username')
        .lean()

      organization = allOrgs.find(org => {
        const orgNameSlug = normalizeSlug(org.name || '')
        return orgNameSlug === normalizedSlug
      }) as typeof organization

      // If found, update the organization with the slug for future lookups
      if (organization) {
        await Organization.updateOne(
          { _id: (organization as any)._id },
          { $set: { slug: normalizedSlug } }
        )
        // Include slug in response
        ;(organization as any).slug = normalizedSlug
      }
    }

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
