import dbConnect from '@/lib/mongodb'
import User from '@/models/User'
import JobPost from '@/models/JobPost'
import Roadmap from '@/models/Roadmap'
import { KnowledgeGraph } from '@/lib/knowledgeGraph'

/**
 * Script to sync all MongoDB data to Neo4j knowledge graph
 * Run this after initializing the schema
 * 
 * Usage: tsx scripts/sync-to-neo4j.ts
 */

async function syncAllData() {
  try {
    console.log('🚀 Starting MongoDB → Neo4j sync...')
    
    await dbConnect()
    console.log('✅ Connected to MongoDB')
    
    // Fetch all data
    console.log('\n📊 Fetching data from MongoDB...')
    const [users, jobs, roadmaps] = await Promise.all([
      User.find({}).lean(),
      JobPost.find({}).lean(),
      Roadmap.find({}).lean()
    ])
    
    console.log(`Found: ${users.length} users, ${jobs.length} jobs, ${roadmaps.length} roadmaps`)
    
    // Sync users
    console.log('\n👥 Syncing users...')
    let syncedUsers = 0
    for (const user of users) {
      try {
        await KnowledgeGraph.syncUser(user as any)
        syncedUsers++
        if (syncedUsers % 10 === 0) {
          console.log(`  Synced ${syncedUsers}/${users.length} users...`)
        }
      } catch (error) {
        console.error(`  Error syncing user ${user._id}:`, error)
      }
    }
    console.log(`✅ Synced ${syncedUsers}/${users.length} users`)
    
    // Sync jobs
    console.log('\n💼 Syncing jobs...')
    let syncedJobs = 0
    for (const job of jobs) {
      try {
        await KnowledgeGraph.syncJob(job as any)
        syncedJobs++
        if (syncedJobs % 10 === 0) {
          console.log(`  Synced ${syncedJobs}/${jobs.length} jobs...`)
        }
      } catch (error) {
        console.error(`  Error syncing job ${job._id}:`, error)
      }
    }
    console.log(`✅ Synced ${syncedJobs}/${jobs.length} jobs`)
    
    // Sync roadmaps
    console.log('\n🗺️  Syncing roadmaps...')
    let syncedRoadmaps = 0
    for (const roadmap of roadmaps) {
      try {
        await KnowledgeGraph.syncRoadmap(roadmap as any)
        syncedRoadmaps++
        if (syncedRoadmaps % 10 === 0) {
          console.log(`  Synced ${syncedRoadmaps}/${roadmaps.length} roadmaps...`)
        }
      } catch (error) {
        console.error(`  Error syncing roadmap ${roadmap._id}:`, error)
      }
    }
    console.log(`✅ Synced ${syncedRoadmaps}/${roadmaps.length} roadmaps`)
    
    console.log('\n🎉 Sync complete!')
    console.log(`\nSummary:`)
    console.log(`  Users: ${syncedUsers}/${users.length}`)
    console.log(`  Jobs: ${syncedJobs}/${jobs.length}`)
    console.log(`  Roadmaps: ${syncedRoadmaps}/${roadmaps.length}`)
    
  } catch (error) {
    console.error('❌ Error syncing data:', error)
    process.exit(1)
  } finally {
    const { closeDriver } = await import('@/lib/neo4j')
    await closeDriver()
    process.exit(0)
  }
}

// Run if called directly
if (require.main === module) {
  syncAllData()
}

export default syncAllData
