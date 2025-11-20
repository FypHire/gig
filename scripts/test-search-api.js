/**
 * Test the vector search API
 * Run with: node scripts/test-search-api.js
 */

const dotenv = require('dotenv')
const path = require('path')

dotenv.config({ path: path.resolve(__dirname, '../.env') })

async function testSearch() {
  console.log('🧪 Testing Vector Search API...\n')

  try {
    const response = await fetch('http://localhost:3000/api/search/vector', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: 'react developer',
        collections: ['jobPosts', 'socialPosts'],
        searchType: 'hybrid',
        limit: 10,
        minScore: 0.5
      })
    })

    console.log('📊 Response Status:', response.status)
    
    const data = await response.json()
    console.log('\n📦 Response Data:')
    console.log(JSON.stringify(data, null, 2))

    if (data.success) {
      console.log('\n✅ Search successful!')
      console.log(`📊 Total results: ${data.totalResults || 0}`)
      console.log(`💼 Job Posts: ${data.results.jobPosts?.length || 0}`)
      console.log(`📱 Social Posts: ${data.results.socialPosts?.length || 0}`)
    } else {
      console.log('\n❌ Search failed!')
      console.log('Error:', data.error)
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message)
  }
}

testSearch()
