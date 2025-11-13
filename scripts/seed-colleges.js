const mongoose = require('mongoose')
const fs = require('fs')
const path = require('path')

// Connect to MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://fyp_dev_database:fyphire@fyphire-dev.hhijlmg.mongodb.net/gig-app?retryWrites=true&w=majority&appName=FYPHire-dev'

async function seedColleges() {
  try {
    await mongoose.connect(MONGODB_URI)
    console.log('Connected to MongoDB')

    // Define College schema
    const collegeSchema = new mongoose.Schema({
      name: { type: String, required: true, trim: true, unique: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true }
    }, { timestamps: true })

    // Create indexes
    collegeSchema.index({ name: 'text', city: 'text', state: 'text' })
    collegeSchema.index({ state: 1 })
    collegeSchema.index({ city: 1 })

    const College = mongoose.model('College', collegeSchema)

    // Read the JSON file
    const filePath = path.join(__dirname, '..', 'public', 'assets', 'overall_participated.json')
    const collegesData = JSON.parse(fs.readFileSync(filePath, 'utf8'))

    console.log(`Found ${collegesData.length} colleges in JSON file`)

    // Clear existing colleges
    await College.deleteMany({})
    console.log('Cleared existing colleges')

    // Insert colleges in batches to avoid memory issues
    const batchSize = 100
    let inserted = 0
    let skipped = 0
    let errors = 0

    for (let i = 0; i < collegesData.length; i += batchSize) {
      const batch = collegesData.slice(i, i + batchSize)
      try {
        const result = await College.insertMany(batch, { ordered: false })
        inserted += result.length
        console.log(`Inserted ${inserted}/${collegesData.length} colleges`)
      } catch (error) {
        // Handle duplicate key errors
        if (error.code === 11000) {
          // Count how many were actually inserted vs duplicates
          const insertedDocs = error.insertedDocs || []
          inserted += insertedDocs.length
          skipped += batch.length - insertedDocs.length
          console.log(`Batch ${i}-${i + batchSize}: Inserted ${insertedDocs.length}, Skipped ${batch.length - insertedDocs.length} duplicates`)
        } else {
          errors++
          console.error(`Error in batch ${i}-${i + batchSize}:`, error.message)
        }
      }
    }

    console.log('\n=== Summary ===')
    console.log(`✅ Successfully inserted: ${inserted}`)
    console.log(`⚠️  Skipped (duplicates): ${skipped}`)
    console.log(`❌ Errors: ${errors}`)
    console.log(`📊 Total in JSON: ${collegesData.length}`)

    console.log('✅ Colleges seeded successfully!')
    process.exit(0)

  } catch (error) {
    console.error('Error seeding colleges:', error)
    process.exit(1)
  }
}

seedColleges()
