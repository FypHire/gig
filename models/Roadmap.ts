import mongoose, { Schema, Document } from 'mongoose'

export interface ICourse {
  id: string
  title: string
  description: string
  thumbnail: string
  platform: string
  url: string
  instructor: string
  duration: string
  completed: boolean
}

export interface ILevel {
  title: string
  description: string
  keyConcepts: string[]
  learningObjectives: string[]
  resources: {
    articles: Array<{ title: string; url: string; description: string }>
    documentation: Array<{ title: string; url: string; description: string }>
    tutorials: Array<{ title: string; url: string; description: string }>
  }
  practiceProjects: Array<{ title: string; description: string; difficulty: string }>
  interviewQuestions: Array<{ question: string; answer: string }>
  courses: ICourse[]
  completed: boolean
  quizTaken: boolean
  quizScore: number | null
  quizQuestions?: any[]
  order: number
}

export interface IRoadmap extends Document {
  _id: string
  userId: string
  title: string
  goal: string
  description: string
  assessmentData: {
    currentLevel: string
    learningGoal: string
    timeCommitment: string
    preferredStyle: string
  }
  levels: ILevel[]
  currentLevel: number
  overallProgress: number
  status: 'active' | 'completed' | 'paused'
  createdAt: Date
  updatedAt: Date
  lastAccessedAt: Date
}

const CourseSchema = new Schema({
  id: { type: String, required: true },
  title: { type: String, required: true },
  description: String,
  thumbnail: String,
  platform: String,
  url: { type: String, required: true },
  instructor: String,
  duration: String,
  completed: { type: Boolean, default: false }
})

const LevelSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  keyConcepts: [{ type: String }],
  learningObjectives: [{ type: String }],
  resources: {
    articles: [{
      title: String,
      url: String,
      description: String
    }],
    documentation: [{
      title: String,
      url: String,
      description: String
    }],
    tutorials: [{
      title: String,
      url: String,
      description: String
    }]
  },
  practiceProjects: [{
    title: String,
    description: String,
    difficulty: String
  }],
  interviewQuestions: [{
    question: String,
    answer: String
  }],
  courses: [CourseSchema],
  completed: { type: Boolean, default: false },
  quizTaken: { type: Boolean, default: false },
  quizScore: { type: Number, default: null },
  quizQuestions: [Schema.Types.Mixed],
  order: { type: Number, required: true }
})

const RoadmapSchema = new Schema<IRoadmap>({
  userId: {
    type: String,
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true
  },
  goal: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  assessmentData: {
    currentLevel: String,
    learningGoal: String,
    timeCommitment: String,
    preferredStyle: String
  },
  levels: [LevelSchema],
  currentLevel: {
    type: Number,
    default: 0
  },
  overallProgress: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'paused'],
    default: 'active'
  },
  lastAccessedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
})

// Create indexes
RoadmapSchema.index({ userId: 1, status: 1 })
RoadmapSchema.index({ createdAt: -1 })

// Delete the old model from cache if it exists
if (mongoose.models.Roadmap) {
  delete mongoose.models.Roadmap
}

export default mongoose.model<IRoadmap>('Roadmap', RoadmapSchema)
