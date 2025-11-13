// Simple test to verify the search logic
const mongoose = require('mongoose')

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://fyp_dev_database:fyphire@fyphire-dev.hhijlmg.mongodb.net/gig-app?retryWrites=true&w=majority&appName=FYPHire-dev'

async function testSearchLogic() {
  try {
    await mongoose.connect(MONGODB_URI)
    console.log('Connected to MongoDB\n')

    const College = mongoose.model('College', new mongoose.Schema({
      name: String,
      city: String,
      state: String
    }))

    // Test the hybrid search logic
    const testSearches = [
      'IIT',           // Short - should use regex
      'MIT',           // Short - should use regex
      'Delhi',         // Medium - should use text search
      'Engineering',   // Long - should use text search
      'Amity',         // Medium - should use text search
      'NIT',           // Short - should use regex
      'Anna',          // Short - should use regex
    ]

    for (const searchTerm of testSearches) {
      console.log(`\n--- Searching for "${searchTerm}" (length: ${searchTerm.length}) ---`)
      
      let query = {}
      if (searchTerm.length <= 4) {
        console.log('Using REGEX search')
        query = {
          $or: [
            { name: { $regex: searchTerm, $options: 'i' } },
            { city: { $regex: searchTerm, $options: 'i' } },
            { state: { $regex: searchTerm, $options: 'i' } }
          ]
        }
      } else {
        console.log('Using TEXT search')
        query = { $text: { $search: searchTerm } }
      }

      const results = await College.find(query).limit(5)
      console.log(`Found ${results.length} results:`)
      results.forEach(r => console.log(`  - ${r.name} (${r.city}, ${r.state})`))
    }

    process.exit(0)
  } catch (error) {
    console.error('Error:', error)
    process.exit(1)
  }
}

testSearchLogic()
