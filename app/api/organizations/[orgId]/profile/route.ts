import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import Organization from '../../../../../models/Organization'

// GET /api/organizations/[orgId]/profile - Get organization profile
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ orgId: string }> }
) {
  try {
    await connectDB()
    
    const { orgId } = await params
    const organization = await Organization.findOne({ 
      organizationId: orgId 
    }).populate('ownerId', 'name email profilePicture').lean()
    
    if (!organization) {
      return NextResponse.json(
        { error: 'Organization not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      success: true,
      organization
    })
  } catch (error) {
    console.error('Error fetching organization profile:', error)
    return NextResponse.json(
      { error: 'Failed to fetch organization profile' },
      { status: 500 }
    )
  }
}

// PUT /api/organizations/[orgId]/profile - Update organization profile
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ orgId: string }> }
) {
  try {
    await connectDB()
    
    const { orgId } = await params
    
    const body = await request.json()
    const {
      name,
      website,
      email,
      about,
      location,
      industry,
      companySize,
      foundedYear,
      profilePicture,
      bannerImage
    } = body
    
    const updateData: any = {}
    if (name) {
      updateData.name = name
      // Regenerate slug when name changes
      let baseSlug = name
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
      let slug = baseSlug
      let counter = 1
      const currentOrg = await Organization.findOne({ organizationId: orgId })
      while (await Organization.findOne({ slug, _id: { $ne: currentOrg?._id } })) {
        slug = `${baseSlug}-${counter}`
        counter++
      }
      updateData.slug = slug
    }
    if (website !== undefined) updateData.website = website
    if (email !== undefined) updateData.email = email
    if (about !== undefined) updateData.about = about
    if (location !== undefined) updateData.location = location
    if (industry !== undefined) updateData.industry = industry
    if (companySize !== undefined) updateData.companySize = companySize
    if (foundedYear !== undefined) updateData.foundedYear = foundedYear
    if (profilePicture !== undefined) updateData.profilePicture = profilePicture
    if (bannerImage !== undefined) updateData.bannerImage = bannerImage
    
    const organization = await Organization.findOneAndUpdate(
      { organizationId: orgId },
      { $set: updateData },
      { new: true, runValidators: true }
    ).populate('ownerId', 'name email profilePicture')
    
    if (!organization) {
      return NextResponse.json(
        { error: 'Organization not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      success: true,
      message: 'Organization profile updated successfully',
      organization
    })
  } catch (error) {
    console.error('Error updating organization profile:', error)
    return NextResponse.json(
      { error: 'Failed to update organization profile' },
      { status: 500 }
    )
  }
}

