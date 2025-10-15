const mongoose = require('mongoose')

// Connect to MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://fyp_dev_database:fyphire@fyphire-dev.hhijlmg.mongodb.net/gig-app?retryWrites=true&w=majority&appName=FYPHire-dev'

async function seedDatabase() {
  try {
    await mongoose.connect(MONGODB_URI)
    console.log('Connected to MongoDB')

    // Clear existing data
    await mongoose.connection.db.dropDatabase()
    console.log('Cleared existing data')

    // Define schemas directly in the seed script
    const userSchema = new mongoose.Schema({
      name: { type: String, required: true, trim: true },
      email: { type: String, required: true, unique: true, lowercase: true, trim: true },
      bio: { type: String, maxlength: 500 },
      isProfessional: { type: Boolean, default: false },
      professionalDetails: {
        companyName: String,
        companyWebsite: String,
        designation: String,
        companyEmail: String,
        proofLink: String,
        status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
        submittedAt: String,
        reviewedAt: String,
        reviewedBy: String
      },
      profilePicture: String,
      followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
    }, { timestamps: true })

    const jobPostSchema = new mongoose.Schema({
      postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      title: { type: String, required: true, trim: true },
      shortDescription: { type: String, required: true, maxlength: 200 },
      detailedDescription: { type: String, required: true, maxlength: 2000 },
      jobType: { type: String, enum: ['Full-time', 'Internship', 'Freelance', 'Contract'], required: true },
      tags: [{ type: String, trim: true }],
      salary: String,
      location: String,
      skillsRequired: [{ type: String, trim: true }],
      applicants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      isActive: { type: Boolean, default: true },
      company: String,
      hashtags: [{ type: String, trim: true }],
      matchPercentage: Number,
      commentsEnabled: { type: Boolean, default: true }
    }, { timestamps: true })

    const commentSchema = new mongoose.Schema({
      postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      content: { type: String, required: true, maxlength: 500 },
      likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
    }, { timestamps: true })

    const socialPostSchema = new mongoose.Schema({
      postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      content: { type: String, required: true, maxlength: 2000 },
      images: [String],
      hashtags: [{ type: String, trim: true }],
      likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      comments: [commentSchema],
      reposts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      type: { type: String, enum: ['social', 'job'], default: 'social' },
      postType: { type: String, enum: ['post', 'job', 'gig'], default: 'post' },
      commentsEnabled: { type: Boolean, default: true }
    }, { timestamps: true })

    const User = mongoose.model('User', userSchema)
    const JobPost = mongoose.model('JobPost', jobPostSchema)
    const SocialPost = mongoose.model('SocialPost', socialPostSchema)

    console.log('Database initialized with empty collections')

    console.log('Database seeded successfully!')
    process.exit(0)

  } catch (error) {
    console.error('Error seeding database:', error)
    process.exit(1)
  }
}

seedDatabase()