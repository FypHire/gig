import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Roadmap from '@/models/Roadmap'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()
    
    const { nodeId, completed } = await request.json()
    const { id: roadmapId } = await params

    if (!nodeId || completed === undefined) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Find the roadmap
    const roadmap = await Roadmap.findById(roadmapId)
    
    if (!roadmap) {
      return NextResponse.json(
        { success: false, error: 'Roadmap not found' },
        { status: 404 }
      )
    }

    // Validate nodes array exists
    if (!roadmap.nodes || !Array.isArray(roadmap.nodes)) {
      return NextResponse.json(
        { success: false, error: 'Invalid roadmap structure' },
        { status: 400 }
      )
    }

    // Update node completion status
    const nodeIndex = roadmap.nodes.findIndex((n: any) => n.id === nodeId)
    
    if (nodeIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'Node not found' },
        { status: 404 }
      )
    }

    roadmap.nodes[nodeIndex].completed = completed

    // Calculate overall progress
    const totalNodes = roadmap.nodes.length
    const completedNodes = roadmap.nodes.filter((n: any) => n.completed).length
    roadmap.overallProgress = Math.round((completedNodes / totalNodes) * 100)

    // Update status if all nodes are completed
    if (completedNodes === totalNodes) {
      roadmap.status = 'completed'
    } else if (roadmap.status === 'completed') {
      roadmap.status = 'active'
    }

    await roadmap.save()

    return NextResponse.json({
      success: true,
      message: 'Node progress updated',
      overallProgress: roadmap.overallProgress,
      completedNodes,
      totalNodes
    })

  } catch (error: any) {
    console.error('Error updating node progress:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
