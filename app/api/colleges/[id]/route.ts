import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import College from '@/models/College'

// GET - Fetch a single college by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect()

    const { id } = await params
    const college = await College.findById(id).lean()

    if (!college) {
      return NextResponse.json(
        { success: false, error: 'College not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: college
    })

  } catch (error: any) {
    console.error('Error fetching college:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch college' },
      { status: 500 }
    )
  }
}

// PUT - Update a college (Admin only)
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect()

    const body = await request.json()
    const { name, city, state } = body

    // Validate required fields
    if (!name || !city || !state) {
      return NextResponse.json(
        { success: false, error: 'Name, city, and state are required' },
        { status: 400 }
      )
    }

    // Check if another college with the same name exists
    const existingCollege = await College.findOne({
      name: name.trim(),
      _id: { $ne: params.id }
    })

    if (existingCollege) {
      return NextResponse.json(
        { success: false, error: 'College with this name already exists' },
        { status: 409 }
      )
    }

    // Update college
    const college = await College.findByIdAndUpdate(
      params.id,
      {
        name: name.trim(),
        city: city.trim(),
        state: state.trim()
      },
      { new: true, runValidators: true }
    )

    if (!college) {
      return NextResponse.json(
        { success: false, error: 'College not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: college,
      message: 'College updated successfully'
    })

  } catch (error: any) {
    console.error('Error updating college:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update college' },
      { status: 500 }
    )
  }
}

// DELETE - Delete a college (Admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect()

    const college = await College.findByIdAndDelete(params.id)

    if (!college) {
      return NextResponse.json(
        { success: false, error: 'College not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'College deleted successfully'
    })

  } catch (error: any) {
    console.error('Error deleting college:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to delete college' },
      { status: 500 }
    )
  }
}
