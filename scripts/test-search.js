const mongoose = require('mongoose')

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://fyp_dev_database:fyphire@fyphire-dev.hhijlmg.mongodb.net/gig-app?retryWrites=true&w=majority&appName=FYPHire-dev'

async function testSearch() {
  try {
    await mongoose.connect(MONGODB_URI)
    console.log('Connected to MongoDB')

    const College = mongoose.model('College', new mongoose.Schema({
      name: String,
      city: String,
      state: String
    }))

    // Test 1: Search for "IIT" using text search
    console.log('\n--- Test 1: Searching for "IIT" (text search) ---')
    const results1 = await College.find({ $text: { $search: 'IIT' } }).limit(10)
    console.log(`Found ${results1.length} results:`)
    results1.forEach(r => console.log(`  - ${r.name} (${r.city}, ${r.state})`))

    // Test 1b: Search for "IIT" using regex
    console.log('\n--- Test 1b: Searching for "IIT" (regex) ---')
    const results1b = await College.find({ name: { $regex: 'IIT', $options: 'i' } }).limit(10)
    console.log(`Found ${results1b.length} results:`)
    results1b.forEach(r => console.log(`  - ${r.name} (${r.city}, ${r.state})`))

    // Test 2: Search for "Delhi"
    console.log('\n--- Test 2: Searching for "Delhi" ---')
    const results2 = await College.find({ $text: { $search: 'Delhi' } }).limit(10)
    console.log(`Found ${results2.length} results:`)
    results2.forEach(r => console.log(`  - ${r.name} (${r.city}, ${r.state})`))

    // Test 3: Search for "Engineering"
    console.log('\n--- Test 3: Searching for "Engineering" ---')
    const results3 = await College.find({ $text: { $search: 'Engineering' } }).limit(10)
    console.log(`Found ${results3.length} results:`)
    results3.forEach(r => console.log(`  - ${r.name} (${r.city}, ${r.state})`))

    // Test 4: Search for "Mumbai"
    console.log('\n--- Test 4: Searching for "Mumbai" ---')
    const results4 = await College.find({ $text: { $search: 'Mumbai' } }).limit(10)
    console.log(`Found ${results4.length} results:`)
    results4.forEach(r => console.log(`  - ${r.name} (${r.city}, ${r.state})`))

    // Test 5: Total count
    console.log('\n--- Total colleges in database ---')
    const total = await College.countDocuments()
    console.log(`Total: ${total} colleges`)

    process.exit(0)
  } catch (error) {
    console.error('Error:', error)
    process.exit(1)
  }
}

testSearch()
