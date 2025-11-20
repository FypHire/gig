/**
 * Script to generate vector embeddings for existing data
 * Run with: node scripts/generate-embeddings.js
 */

const mongoose = require('mongoose')
const dotenv = require('dotenv')
const path = require('path')

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env') })

const MONGODB_URI = process.env.MONGODB_URI
const HUGGINGFACE_API_KEY = process.env.HUGGINGFACE_API_KEY

if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI not found in environment variables')
  process.exit(1)
}

if (!HUGGINGFACE_API_KEY) {
  console.warn('⚠️ HUGGINGFACE_API_KEY not found - will use fallback local embeddings')
  console.warn('⚠️ For better accuracy, get a free API key from https://huggingface.co/settings/tokens')
} else {
  console.log('✅ Using Hugging Face API for high-quality embeddings')
}

// Generate embedding using Hugging Face API (with fallback)
async function generateEmbedding(text) {
  const apiKey = HUGGINGFACE_API_KEY

  // Try Hugging Face API first
  if (apiKey) {
    try {
      const cleanText = text.replace(/\s+/g, ' ').trim().substring(0, 8000)

      const response = await fetch(
        'https://api-inference.huggingface.co/models/sentence-transformers/all-MiniLM-L6-v2',
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            inputs: cleanText,
            options: {
              wait_for_model: true
            }
          })
        }
      )

      if (response.ok) {
        const embedding = await response.json()
        if (Array.isArray(embedding) && embedding.length > 0) {
          return embedding
        }
      }
    } catch (error) {
      console.warn('⚠️ Hugging Face API error, using fallback:', error.message)
    }
  }

  // Fallback to local method
  return generateLocalEmbedding(text)
}

// Fallback local embedding generation
function generateLocalEmbedding(text) {
  const cleanText = text.toLowerCase().replace(/\s+/g, ' ').trim()
  
  const embedding = new Array(384).fill(0)
  const words = cleanText.split(' ')
  const chars = cleanText.split('')
  
  for (let i = 0; i < words.length && i < 128; i++) {
    const word = words[i]
    const hash = simpleHash(word)
    embedding[i] = Math.sin(hash) * 0.5 + 0.5
  }
  
  for (let i = 0; i < chars.length - 2 && i < 128; i++) {
    const trigram = chars[i] + chars[i + 1] + chars[i + 2]
    const hash = simpleHash(trigram)
    embedding[128 + i] = Math.cos(hash) * 0.5 + 0.5
  }
  
  const keywords = [
    'react', 'javascript', 'typescript', 'node', 'python', 'java', 'senior', 'junior',
    'developer', 'engineer', 'frontend', 'backend', 'fullstack', 'remote', 'onsite',
    'experience', 'skills', 'team', 'project', 'design', 'api', 'database', 'cloud',
    'aws', 'azure', 'docker', 'kubernetes', 'agile', 'scrum', 'git', 'testing'
  ]
  
  for (let i = 0; i < keywords.length && i < 128; i++) {
    const keyword = keywords[i]
    const count = (cleanText.match(new RegExp(keyword, 'g')) || []).length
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

// Prepare text for embedding
function prepareTextForEmbedding(fields) {
  const parts = []

  for (const [key, value] of Object.entries(fields)) {
    if (value) {
      if (Array.isArray(value)) {
        parts.push(value.join(' '))
      } else if (typeof value === 'string') {
        parts.push(value)
      } else if (typeof value === 'object') {
        parts.push(JSON.stringify(value))
      }
    }
  }

  return parts.join(' ').replace(/\s+/g, ' ').trim()
}

// Generate embeddings for users
async function generateUserEmbeddings() {
  console.log('\n📊 Generating embeddings for users...')
  
  const User = global.User || mongoose.model('User')
  const users = await User.find({})
  
  let processed = 0
  let skipped = 0
  let errors = 0

  for (const user of users) {
    try {
      // Skip if already has embedding (unless force mode)
      const forceRegenerate = process.argv.includes('--force')
      if (!forceRegenerate && user.profileEmbedding && user.profileEmbedding.length > 0) {
        skipped++
        continue
      }

      const profileText = prepareTextForEmbedding({
        name: user.name,
        bio: user.bio,
        skills: user.skills,
        interests: user.interests,
        experience: user.experience,
        education: user.education
      })

      if (!profileText) {
        skipped++
        continue
      }

      const embedding = await generateEmbedding(profileText)
      user.profileEmbedding = embedding
      await user.save()

      processed++
      console.log(`✅ Generated embedding for user: ${user.name} (${processed}/${users.length})`)

      // Rate limiting: wait 100ms between requests
      await new Promise(resolve => setTimeout(resolve, 100))
    } catch (error) {
      errors++
      console.error(`❌ Error processing user ${user.name}:`, error.message)
    }
  }

  console.log(`\n✅ Users: ${processed} processed, ${skipped} skipped, ${errors} errors`)
}

// Generate embeddings for job openings
async function generateJobEmbeddings() {
  console.log('\n💼 Generating embeddings for job openings...')
  
  const JobOpening = global.JobOpening || mongoose.model('JobOpening')
  const jobs = await JobOpening.find({})
  
  let processed = 0
  let skipped = 0
  let errors = 0

  for (const job of jobs) {
    try {
      // Skip if already has embedding (unless force mode)
      const forceRegenerate = process.argv.includes('--force')
      if (!forceRegenerate && job.contentEmbedding && job.contentEmbedding.length > 0) {
        skipped++
        continue
      }

      const jobText = prepareTextForEmbedding({
        title: job.title,
        company: job.company,
        content: job.content,
        excerpt: job.excerpt,
        location: job.location,
        jobType: job.jobType,
        requirements: job.requirements,
        benefits: job.benefits,
        tags: job.tags
      })

      if (!jobText) {
        skipped++
        continue
      }

      const embedding = await generateEmbedding(jobText)
      job.contentEmbedding = embedding
      await job.save()

      processed++
      console.log(`✅ Generated embedding for job: ${job.title} (${processed}/${jobs.length})`)

      // Rate limiting: wait 100ms between requests
      await new Promise(resolve => setTimeout(resolve, 100))
    } catch (error) {
      errors++
      console.error(`❌ Error processing job ${job.title}:`, error.message)
    }
  }

  console.log(`\n✅ Jobs: ${processed} processed, ${skipped} skipped, ${errors} errors`)
}

// Generate embeddings for job posts
async function generateJobPostEmbeddings() {
  console.log('\n💼 Generating embeddings for job posts...')
  
  const JobPost = global.JobPost || mongoose.model('JobPost')
  const jobPosts = await JobPost.find({})
  
  let processed = 0
  let skipped = 0
  let errors = 0

  for (const jobPost of jobPosts) {
    try {
      // Skip if already has embedding (unless force mode)
      const forceRegenerate = process.argv.includes('--force')
      if (!forceRegenerate && jobPost.contentEmbedding && jobPost.contentEmbedding.length > 0) {
        skipped++
        continue
      }

      const jobText = prepareTextForEmbedding({
        title: jobPost.title,
        company: jobPost.company,
        shortDescription: jobPost.shortDescription,
        detailedDescription: jobPost.detailedDescription,
        location: jobPost.location,
        jobType: jobPost.jobType,
        skillsRequired: jobPost.skillsRequired,
        tags: jobPost.tags,
        hashtags: jobPost.hashtags
      })

      if (!jobText) {
        skipped++
        continue
      }

      const embedding = await generateEmbedding(jobText)
      jobPost.contentEmbedding = embedding
      await jobPost.save()

      processed++
      console.log(`✅ Generated embedding for job post: ${jobPost.title} (${processed}/${jobPosts.length})`)

      // Rate limiting: wait 100ms between requests
      await new Promise(resolve => setTimeout(resolve, 100))
    } catch (error) {
      errors++
      console.error(`❌ Error processing job post ${jobPost.title}:`, error.message)
    }
  }

  console.log(`\n✅ Job Posts: ${processed} processed, ${skipped} skipped, ${errors} errors`)
}

// Generate embeddings for social posts
async function generateSocialPostEmbeddings() {
  console.log('\n📱 Generating embeddings for social posts...')
  
  const SocialPost = global.SocialPost || mongoose.model('SocialPost')
  const socialPosts = await SocialPost.find({})
  
  let processed = 0
  let skipped = 0
  let errors = 0

  for (const post of socialPosts) {
    try {
      // Skip if already has embedding (unless force mode)
      const forceRegenerate = process.argv.includes('--force')
      if (!forceRegenerate && post.contentEmbedding && post.contentEmbedding.length > 0) {
        skipped++
        continue
      }

      const postText = prepareTextForEmbedding({
        content: post.content,
        hashtags: post.hashtags,
        location: post.location,
        postType: post.postType,
        type: post.type
      })

      if (!postText) {
        skipped++
        continue
      }

      const embedding = await generateEmbedding(postText)
      post.contentEmbedding = embedding
      await post.save()

      processed++
      const postPreview = post.content.substring(0, 50) + '...'
      console.log(`✅ Generated embedding for ${post.postType || 'social'} post: ${postPreview} (${processed}/${socialPosts.length})`)

      // Rate limiting: wait 100ms between requests
      await new Promise(resolve => setTimeout(resolve, 100))
    } catch (error) {
      errors++
      console.error(`❌ Error processing social post:`, error.message)
    }
  }

  console.log(`\n✅ Social Posts: ${processed} processed, ${skipped} skipped, ${errors} errors`)
}

// Define schemas directly in the script
const UserSchema = new mongoose.Schema({
  authId: String,
  name: String,
  email: String,
  bio: String,
  skills: [String],
  aiSkills: [String],
  aiSummary: String,
  experience: mongoose.Schema.Types.Mixed,
  education: mongoose.Schema.Types.Mixed,
  aiEducation: [String],
  profileEmbedding: [Number]
}, { timestamps: true })

const JobOpeningSchema = new mongoose.Schema({
  title: String,
  company: String,
  companyLogo: String,
  content: String,
  excerpt: String,
  location: String,
  jobType: String,
  requirements: [String],
  benefits: [String],
  tags: [String],
  contentEmbedding: [Number]
}, { timestamps: true })

const JobPostSchema = new mongoose.Schema({
  title: String,
  company: String,
  shortDescription: String,
  detailedDescription: String,
  location: String,
  jobType: String,
  skillsRequired: [String],
  tags: [String],
  hashtags: [String],
  isActive: Boolean,
  contentEmbedding: [Number]
}, { timestamps: true })

const SocialPostSchema = new mongoose.Schema({
  content: String,
  hashtags: [String],
  location: String,
  type: String,
  postType: String,
  contentEmbedding: [Number]
}, { timestamps: true })

// Main function
async function main() {
  try {
    // Check for --force flag
    const forceRegenerate = process.argv.includes('--force')
    
    if (forceRegenerate) {
      console.log('🔄 Force regenerate mode: Will regenerate ALL embeddings')
    }
    
    console.log('🚀 Starting embedding generation...')
    console.log(`📡 Connecting to MongoDB...`)

    await mongoose.connect(MONGODB_URI)
    console.log('✅ Connected to MongoDB')

    // Register models
    const User = mongoose.models.User || mongoose.model('User', UserSchema)
    const JobOpening = mongoose.models.JobOpening || mongoose.model('JobOpening', JobOpeningSchema)
    const JobPost = mongoose.models.JobPost || mongoose.model('JobPost', JobPostSchema)
    const SocialPost = mongoose.models.SocialPost || mongoose.model('SocialPost', SocialPostSchema)

    // Override the model references in the functions
    global.User = User
    global.JobOpening = JobOpening
    global.JobPost = JobPost
    global.SocialPost = SocialPost

    // Generate embeddings
    await generateUserEmbeddings()
    await generateJobEmbeddings()
    await generateJobPostEmbeddings()
    await generateSocialPostEmbeddings()

    console.log('\n🎉 Embedding generation complete!')
  } catch (error) {
    console.error('❌ Error:', error)
  } finally {
    await mongoose.disconnect()
    console.log('👋 Disconnected from MongoDB')
  }
}

main()
