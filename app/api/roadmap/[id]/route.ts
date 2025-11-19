import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Roadmap from '@/models/Roadmap'

// GET - Fetch single roadmap
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params
  try {
    await dbConnect()

    const roadmap = await Roadmap.findById(params.id).lean()

    if (!roadmap) {
      return NextResponse.json(
        { success: false, error: 'Roadmap not found' },
        { status: 404 }
      )
    }

    // Update last accessed
    await Roadmap.findByIdAndUpdate(params.id, { lastAccessedAt: new Date() })

    return NextResponse.json({
      success: true,
      data: roadmap
    })

  } catch (error: any) {
    console.error('Error fetching roadmap:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch roadmap' },
      { status: 500 }
    )
  }
}

// DELETE - Delete a roadmap
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params
    await dbConnect()

    const roadmap = await Roadmap.findByIdAndDelete(params.id)

    if (!roadmap) {
      return NextResponse.json(
        { success: false, error: 'Roadmap not found' },
        { status: 404 }
      )
    }

    console.log('🗑️ [API] Deleted roadmap:', roadmap.title)

    return NextResponse.json({
      success: true,
      message: 'Roadmap deleted successfully'
    })

  } catch (error: any) {
    console.error('Error deleting roadmap:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to delete roadmap' },
      { status: 500 }
    )
  }
}
