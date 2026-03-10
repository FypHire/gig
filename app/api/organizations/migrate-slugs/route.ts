import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../lib/mongodb'
import Organization from '../../../../models/Organization'

// POST /api/organizations/migrate-slugs - Generate slugs for existing organizations that don't have one
export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const orgsWithoutSlug = await Organization.find({ $or: [{ slug: { $exists: false } }, { slug: null }, { slug: '' }] })

    let updated = 0
    for (const org of orgsWithoutSlug) {
      let baseSlug = org.name
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')

      let slug = baseSlug
      let counter = 1
      while (await Organization.findOne({ slug, _id: { $ne: org._id } })) {
        slug = `${baseSlug}-${counter}`
        counter++
      }

      org.slug = slug
      await org.save()
      updated++
    }

    return NextResponse.json({
      success: true,
      message: `Migrated ${updated} organizations with slugs`,
      updated
    })
  } catch (error) {
    console.error('Error migrating slugs:', error)
    return NextResponse.json(
      { error: 'Failed to migrate slugs' },
      { status: 500 }
    )
  }
}
