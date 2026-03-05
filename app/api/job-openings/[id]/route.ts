import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import JobOpening from '@/models/JobOpening'

// GET - Fetch single job opening
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()
    
    const { id } = await params
    const jobOpening = await JobOpening.findById(id)
    
    if (!jobOpening) {
      return NextResponse.json(
        { success: false, error: 'Job opening not found' },
        { status: 404 }
      )
    }

    // Increment views
    jobOpening.views += 1
    await jobOpening.save()

    return NextResponse.json({
      success: true,
      data: jobOpening
    })

  } catch (error: any) {
    console.error('Error fetching job opening:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT - Update job opening (Admin only)
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    
    const body = await request.json()
    const updateData: any = { ...body }

    // If status is being changed to active and it wasn't active before, set publishedAt
    if (updateData.status === 'active') {
      const existing = await JobOpening.findById(params.id)
      if (existing && existing.status !== 'active' && !existing.publishedAt) {
        updateData.publishedAt = new Date()
      }
    }

    const jobOpening = await JobOpening.findByIdAndUpdate(
      params.id,
      updateData,
      { new: true, runValidators: true }
    )

    if (!jobOpening) {
      return NextResponse.json(
        { success: false, error: 'Job opening not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Job opening updated successfully',
      data: jobOpening
    })

  } catch (error: any) {
    console.error('Error updating job opening:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE - Delete job opening (Admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    
    const jobOpening = await JobOpening.findByIdAndDelete(params.id)

    if (!jobOpening) {
      return NextResponse.json(
        { success: false, error: 'Job opening not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Job opening deleted successfully'
    })

  } catch (error: any) {
    console.error('Error deleting job opening:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
