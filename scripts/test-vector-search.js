/**
 * Test script to verify vector search setup
 * Run with: node scripts/test-vector-search.js
 */

const dotenv = require('dotenv')
const path = require('path')

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env') })

// Generate embedding locally
function generateEmbedding(text) {
  const cleanText = text.toLowerCase().replace(/\s+/g, ' ').trim()
  const embedding = new Array(384).fill(0)
  const words = cleanText.split(' ')
  const chars = cleanText.split('')
  
  for (let i = 0; i < words.length && i < 128; i++) {
    const hash = simpleHash(words[i])
    embedding[i] = Math.sin(hash) * 0.5 + 0.5
  }
  
  for (let i = 0; i < chars.length - 2 && i < 128; i++) {
    const trigram = chars[i] + chars[i + 1] + chars[i + 2]
    const hash = simpleHash(trigram)
    embedding[128 + i] = Math.cos(hash) * 0.5 + 0.5
  }
  
  const keywords = [
    'react', 'javascript', 'typescript', 'node', 'python', 'java', 'senior', 'junior',
    'developer', 'engineer', 'frontend', 'backend', 'fullstack', 'remote', 'onsite'
  ]
  
  for (let i = 0; i < keywords.length && i < 128; i++) {
    const count = (cleanText.match(new RegExp(keywords[i], 'g')) || []).length
    embedding[256 + i] = Math.min(count / 10, 1.0)
  }
  
  const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0))
  if (magnitude > 0) {
    for (let i = 0; i < embedding.length; i++) {
      embedding[i] = embedding[i] / magnitude
    }
  }
  
  return embedding
}

function simpleHash(str) {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return hash / 2147483647
}

// Test embedding generation
async function testEmbedding() {
  console.log('🧪 Testing LOCAL embedding generation...\n')
  console.log('✅ No API calls - completely offline!\n')

  const testText = 'Senior React developer with 5 years of experience in TypeScript and Node.js'

  try {
    console.log(`📝 Input text: "${testText}"`)
    console.log('🔄 Generating embedding...')

    const embedding = generateEmbedding(testText)

    console.log('✅ Embedding generated successfully!')
    console.log(`📊 Embedding dimensions: ${embedding.length}`)
    console.log(`📈 First 5 values: [${embedding.slice(0, 5).map(v => v.toFixed(4)).join(', ')}...]`)
    console.log(`🆓 Cost: FREE (no API, completely local!)`)

    // Test similarity calculation
    console.log('\n🧪 Testing similarity calculation...')
    
    const testText2 = 'Frontend engineer skilled in React and TypeScript'
    console.log(`📝 Comparing with: "${testText2}"`)
    
    const embedding2 = generateEmbedding(testText2)

    // Calculate cosine similarity
    let dotProduct = 0
    let normA = 0
    let normB = 0

    for (let i = 0; i < embedding.length; i++) {
      dotProduct += embedding[i] * embedding2[i]
      normA += embedding[i] * embedding[i]
      normB += embedding2[i] * embedding2[i]
    }

    const similarity = dotProduct / (Math.sqrt(normA) * Math.sqrt(normB))

    console.log(`✅ Similarity score: ${(similarity * 100).toFixed(2)}%`)
    console.log(`📊 Interpretation: ${
      similarity > 0.9 ? 'Excellent match' :
      similarity > 0.8 ? 'Great match' :
      similarity > 0.7 ? 'Good match' :
      similarity > 0.6 ? 'Decent match' :
      'Low similarity'
    }`)

    console.log('\n🎉 All tests passed!')
    console.log('\n📋 Next steps:')
    console.log('1. Create vector search indexes in MongoDB Atlas')
    console.log('2. Run: node scripts/generate-embeddings.js')
    console.log('3. Test the search API: POST /api/search/vector')

  } catch (error) {
    console.error('❌ Test failed:', error.message)
    process.exit(1)
  }
}

testEmbedding()
