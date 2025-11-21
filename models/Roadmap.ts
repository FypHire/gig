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

// Flowchart Node Structure (roadmap.sh style)
export interface IRoadmapNode {
  id: string
  title: string
  description: string
  type: 'core' | 'optional' | 'tool' | 'subtopic' // core=yellow, optional=beige, tool=green
  category?: string // e.g., "Frontend", "Backend", "DevOps"
  position: {
    x: number
    y: number
  }
  resources: {
    articles: Array<{ title: string; url: string; description: string }>
    documentation: Array<{ title: string; url: string; description: string }>
    tutorials: Array<{ title: string; url: string; description: string }>
    videos: Array<{ title: string; url: string; description: string; platform: string }>
  }
  practiceProjects: Array<{ title: string; description: string; difficulty: string }>
  interviewQuestions: Array<{ question: string; answer: string }>
  courses: ICourse[]
  completed: boolean
  quizTaken?: boolean
  quizScore?: number | null
  estimatedHours?: number
  prerequisites: string[] // IDs of nodes that should be completed first
  relatedNodes: string[] // IDs of related/optional nodes
}

// Connection between nodes
export interface IRoadmapEdge {
  id: string
  source: string // source node ID
  target: string // target node ID
  type: 'required' | 'optional' | 'related' // solid line, dotted line, etc.
  label?: string
}

// Legacy Level Structure (for backward compatibility)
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
  // New flowchart structure
  visualizationType?: 'flowchart' | 'linear' // Default to 'linear' for backward compatibility
  nodes?: IRoadmapNode[]
  edges?: IRoadmapEdge[]
  // Legacy linear structure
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

// Flowchart Node Schema
const RoadmapNodeSchema = new Schema({
  id: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['core', 'optional', 'tool', 'subtopic'],
    default: 'core'
  },
  category: String,
  position: {
    x: { type: Number, required: true },
    y: { type: Number, required: true }
  },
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
    }],
    videos: [{
      title: String,
      url: String,
      description: String,
      platform: String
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
  estimatedHours: Number,
  prerequisites: [{ type: String }],
  relatedNodes: [{ type: String }]
})

// Edge Schema
const RoadmapEdgeSchema = new Schema({
  id: { type: String, required: true },
  source: { type: String, required: true },
  target: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['required', 'optional', 'related'],
    default: 'required'
  },
  label: String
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
  // New flowchart structure
  visualizationType: {
    type: String,
    enum: ['flowchart', 'linear'],
    default: 'linear'
  },
  nodes: [RoadmapNodeSchema],
  edges: [RoadmapEdgeSchema],
  // Legacy linear structure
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
RoadmapSchema.index({ userId: 1, status: 1 }) // Compound index for user roadmaps
RoadmapSchema.index({ userId: 1, createdAt: -1 })
RoadmapSchema.index({ createdAt: -1 })
RoadmapSchema.index({ lastAccessedAt: -1 })

// Delete the old model from cache if it exists
if (mongoose.models.Roadmap) {
  delete mongoose.models.Roadmap
}

export default mongoose.model<IRoadmap>('Roadmap', RoadmapSchema)
