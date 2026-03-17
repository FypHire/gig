import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../../lib/mongodb'
import OrganizationProduct from '../../../../../../models/OrganizationProduct'

export const dynamic = 'force-dynamic'

// PUT /api/organizations/[orgId]/products/[productId] - Update a product
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ orgId: string; productId: string }> }
) {
  try {
    await connectDB()
    const { productId } = await params
    const body = await request.json()
    const { name, description, price, currency, images, category, tags, website, status, featured } = body

    const product = await OrganizationProduct.findById(productId)
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    if (name !== undefined) product.name = name
    if (description !== undefined) product.description = description
    if (price !== undefined) product.price = price
    if (currency !== undefined) product.currency = currency
    if (images !== undefined) product.images = images
    if (category !== undefined) product.category = category
    if (tags !== undefined) product.tags = tags
    if (website !== undefined) product.website = website
    if (status !== undefined) product.status = status
    if (featured !== undefined) product.featured = featured

    await product.save()

    const updated = await OrganizationProduct.findById(productId)
      .populate('organizationId', 'name profilePicture')
      .lean()

    return NextResponse.json({ success: true, message: 'Product updated successfully', product: updated })
  } catch (error) {
    console.error('Error updating product:', error)
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 })
  }
}

// DELETE /api/organizations/[orgId]/products/[productId] - Delete a product
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ orgId: string; productId: string }> }
) {
  try {
    await connectDB()
    const { productId } = await params

    const product = await OrganizationProduct.findByIdAndDelete(productId)
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true, message: 'Product deleted successfully' })
  } catch (error) {
    console.error('Error deleting product:', error)
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 })
  }
}
