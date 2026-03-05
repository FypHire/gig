import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import OrganizationProduct from '../../../../../models/OrganizationProduct'
import Organization from '../../../../../models/Organization'

// GET /api/organizations/[orgId]/products - Get organization products
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ orgId: string }> }
) {
  try {
    await connectDB()
    
    const { orgId } = await params
    // Find organization by organizationId (PropelAuth ID)
    const organization = await Organization.findOne({ 
      organizationId: orgId 
    })
    
    if (!organization) {
      return NextResponse.json(
        { error: 'Organization not found' },
        { status: 404 }
      )
    }
    
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') || 'active'
    const featured = searchParams.get('featured')
    
    const query: any = { organizationId: organization._id }
    if (status) query.status = status
    if (featured === 'true') query.featured = true
    
    const products = await OrganizationProduct.find(query)
      .populate('organizationId', 'name profilePicture')
      .sort({ featured: -1, createdAt: -1 })
      .lean()
    
    return NextResponse.json({
      success: true,
      products
    })
  } catch (error) {
    console.error('Error fetching organization products:', error)
    return NextResponse.json(
      { error: 'Failed to fetch organization products' },
      { status: 500 }
    )
  }
}

// POST /api/organizations/[orgId]/products - Create organization product
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ orgId: string }> }
) {
  try {
    await connectDB()
    
    const { orgId } = await params
    
    const body = await request.json()
    const {
      name,
      description,
      price,
      currency,
      images,
      category,
      tags,
      website,
      status,
      featured
    } = body
    
    // Find organization by organizationId (PropelAuth ID)
    const organization = await Organization.findOne({ 
      organizationId: orgId 
    })
    
    if (!organization) {
      return NextResponse.json(
        { error: 'Organization not found' },
        { status: 404 }
      )
    }
    
    if (!name || !description) {
      return NextResponse.json(
        { error: 'Name and description are required' },
        { status: 400 }
      )
    }
    
    const product = new OrganizationProduct({
      organizationId: organization._id,
      name,
      description,
      price,
      currency: currency || 'USD',
      images: images || [],
      category,
      tags: tags || [],
      website,
      status: status || 'active',
      featured: featured || false
    })
    
    await product.save()
    
    const populatedProduct = await OrganizationProduct.findById(product._id)
      .populate('organizationId', 'name profilePicture')
      .lean()
    
    return NextResponse.json({
      success: true,
      message: 'Product created successfully',
      product: populatedProduct
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating organization product:', error)
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    )
  }
}

