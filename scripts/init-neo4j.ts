import dbConnect from '@/lib/mongodb'
import { KnowledgeGraph } from '@/lib/knowledgeGraph'

/**
 * Script to initialize Neo4j knowledge graph schema
 * Run this once to set up constraints and indexes
 * 
 * Usage: node scripts/init-neo4j.js
 * Or: tsx scripts/init-neo4j.ts
 */

async function initializeNeo4j() {
  try {
    console.log('🚀 Initializing Neo4j knowledge graph...')
    
    // Initialize schema (constraints and indexes)
    await KnowledgeGraph.initializeSchema()
    
    console.log('✅ Neo4j schema initialized successfully!')
    console.log('')
    console.log('Next steps:')
    console.log('1. Sync existing data: npm run sync-graph')
    console.log('2. Start using recommendations in your app')
    
  } catch (error) {
    console.error('❌ Error initializing Neo4j:', error)
    process.exit(1)
  } finally {
    process.exit(0)
  }
}

// Run if called directly
if (require.main === module) {
  initializeNeo4j()
}

export default initializeNeo4j
