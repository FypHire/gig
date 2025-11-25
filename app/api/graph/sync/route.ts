import { NextRequest, NextResponse } from 'next/server'
import { KnowledgeGraph } from '@/lib/knowledgeGraph'
import dbConnect from '@/lib/mongodb'
import User from '@/models/User'
import JobPost from '@/models/JobPost'
import Roadmap from '@/models/Roadmap'

/**
 * POST /api/graph/sync
 * Sync data from MongoDB to Neo4j knowledge graph
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { type, id, data } = body

    if (!type) {
      return NextResponse.json(
        { success: false, error: 'type is required (user, job, roadmap, all)' },
        { status: 400 }
      )
    }

    await dbConnect()

    switch (type) {
      case 'user':
        if (!id) {
          return NextResponse.json(
            { success: false, error: 'User ID is required' },
            { status: 400 }
          )
        }
        const user = data || await User.findById(id).lean()
        if (!user) {
          return NextResponse.json(
            { success: false, error: 'User not found' },
            { status: 404 }
          )
        }
        await KnowledgeGraph.syncUser(user)
        return NextResponse.json({
          success: true,
          message: `User ${user.name} synced successfully`
        })

      case 'job':
        if (!id) {
          return NextResponse.json(
            { success: false, error: 'Job ID is required' },
            { status: 400 }
          )
        }
        const job = data || await JobPost.findById(id).lean()
        if (!job) {
          return NextResponse.json(
            { success: false, error: 'Job not found' },
            { status: 404 }
          )
        }
        await KnowledgeGraph.syncJob(job)
        return NextResponse.json({
          success: true,
          message: `Job ${job.title} synced successfully`
        })

      case 'roadmap':
        if (!id) {
          return NextResponse.json(
            { success: false, error: 'Roadmap ID is required' },
            { status: 400 }
          )
        }
        const roadmap = data || await Roadmap.findById(id).lean()
        if (!roadmap) {
          return NextResponse.json(
            { success: false, error: 'Roadmap not found' },
            { status: 404 }
          )
        }
        await KnowledgeGraph.syncRoadmap(roadmap)
        return NextResponse.json({
          success: true,
          message: `Roadmap ${roadmap.title} synced successfully`
        })

      case 'all':
        // Sync all data (use with caution - can be slow)
        const [users, jobs, roadmaps] = await Promise.all([
          User.find({}).lean(),
          JobPost.find({}).lean(),
          Roadmap.find({}).lean()
        ])

        let syncedCount = { users: 0, jobs: 0, roadmaps: 0 }

        // Sync users
        for (const u of users) {
          try {
            await KnowledgeGraph.syncUser(u as any)
            syncedCount.users++
          } catch (error) {
            console.error(`Error syncing user ${u._id}:`, error)
          }
        }

        // Sync jobs
        for (const j of jobs) {
          try {
            await KnowledgeGraph.syncJob(j as any)
            syncedCount.jobs++
          } catch (error) {
            console.error(`Error syncing job ${j._id}:`, error)
          }
        }

        // Sync roadmaps
        for (const r of roadmaps) {
          try {
            await KnowledgeGraph.syncRoadmap(r as any)
            syncedCount.roadmaps++
          } catch (error) {
            console.error(`Error syncing roadmap ${r._id}:`, error)
          }
        }

        return NextResponse.json({
          success: true,
          message: 'All data synced successfully',
          syncedCount
        })

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid sync type' },
          { status: 400 }
        )
    }

  } catch (error: any) {
    console.error('Error syncing to knowledge graph:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to sync data' },
      { status: 500 }
    )
  }
}

/**
 * GET /api/graph/sync/status
 * Get sync status and statistics
 */
export async function GET(request: NextRequest) {
  try {
    const { runQuery } = await import('@/lib/neo4j')
    
    const stats = await runQuery(`
      MATCH (n)
      WITH labels(n) as nodeType, count(*) as count
      RETURN nodeType[0] as type, count
      ORDER BY count DESC
    `)

    const relationships = await runQuery(`
      MATCH ()-[r]->()
      WITH type(r) as relType, count(*) as count
      RETURN relType as type, count
      ORDER BY count DESC
    `)

    return NextResponse.json({
      success: true,
      data: {
        nodes: stats,
        relationships: relationships,
        totalNodes: stats.reduce((sum: number, item: any) => sum + item.count, 0),
        totalRelationships: relationships.reduce((sum: number, item: any) => sum + item.count, 0)
      }
    })

  } catch (error: any) {
    console.error('Error getting sync status:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to get sync status' },
      { status: 500 }
    )
  }
}
