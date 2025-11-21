# Interactive Flowchart Roadmap Feature

## Overview
We've successfully implemented an interactive, roadmap.sh-style flowchart visualization for learning roadmaps. Users can now choose between two visualization types when creating roadmaps:

1. **Interactive Flowchart** (NEW) - Visual, node-based roadmap similar to roadmap.sh
2. **Linear Path** (Existing) - Traditional step-by-step level progression

## Features Implemented

### 1. Flowchart Data Model
**File**: `models/Roadmap.ts`

Added new interfaces and schemas:
- `IRoadmapNode` - Individual topic nodes with position, resources, projects, etc.
- `IRoadmapEdge` - Connections between nodes (required, optional, related)
- `visualizationType` field - Determines which view to render
- Backward compatible with existing linear roadmaps

### 2. AI Flowchart Generation
**File**: `app/api/roadmap/generate-flowchart/route.ts`

- New API endpoint: `POST /api/roadmap/generate-flowchart`
- Uses NVIDIA Nemotron AI model to generate:
  - 15-25 interconnected nodes
  - Node types: core (yellow), optional (beige), tool (green), subtopic (beige)
  - Hierarchical layout with x,y coordinates
  - Dependencies and relationships
  - Comprehensive resources per node

### 3. Interactive Flowchart Component
**File**: `app/dashboard/components/RoadmapFlowchart.tsx`

Features:
- **Pan & Zoom**: Mouse drag to pan, scroll to zoom
- **Node Styling**: Color-coded by type (core=yellow, optional=beige, tool=green)
- **Completion Tracking**: Green checkmark on completed nodes
- **Interactive**: Click any node to view details
- **Connections**: Visual arrows showing learning paths
  - Solid lines = required prerequisites
  - Dotted lines = optional/related topics
- **Legend**: Shows node type meanings
- **Controls**: Zoom in/out, reset view buttons

### 4. Node Detail Panel
**File**: `app/dashboard/components/NodeDetailPanel.tsx`

Sidebar that opens when clicking a node:
- **Node Information**: Title, description, estimated hours, type badge
- **Prerequisites**: Shows which topics to complete first
- **Free Resources**: 
  - Articles (with descriptions)
  - Documentation links
  - Tutorials
  - Video courses
- **Practice Projects**: Hands-on coding exercises with difficulty levels
- **Interview Questions**: Q&A for interview prep
- **Related Topics**: Suggested additional learning
- **Mark Complete**: Button to track progress

### 5. Roadmap Viewer Wrapper
**File**: `app/dashboard/components/RoadmapViewer.tsx`

Smart component that:
- Detects roadmap visualization type
- Renders appropriate view (flowchart or linear)
- Provides view toggle if both formats exist
- Handles node progress tracking
- Manages detail panel state

### 6. Node Progress Tracking
**File**: `app/api/roadmap/[id]/node-progress/route.ts`

- New API endpoint: `PUT /api/roadmap/:id/node-progress`
- Updates individual node completion status
- Calculates overall progress percentage
- Updates roadmap status (active/completed)

### 7. Enhanced Roadmap Creation
**File**: `app/dashboard/components/AIRoadmapChat.tsx`

Added visualization type selector:
- **Interactive Flowchart** 🗺️ - Visual roadmap.sh style
- **Linear Path** 📚 - Step-by-step levels
- User chooses before generation
- Different AI prompts for each type

## How It Works

### Creating a Flowchart Roadmap

1. User navigates to **Courses & Learning** → **My Roadmaps**
2. Clicks **Create New Roadmap**
3. Chats with AI about learning goals (or skips)
4. Selects **Interactive Flowchart** visualization type
5. AI generates comprehensive flowchart with 15-25 nodes
6. Roadmap displays as interactive visual graph

### Using the Flowchart

1. **Navigate**: 
   - Drag canvas to pan
   - Scroll to zoom in/out
   - Click "Reset" to center view

2. **Explore Topics**:
   - Click any node to open detail panel
   - View resources, projects, interview questions
   - Check prerequisites before starting

3. **Track Progress**:
   - Click "Mark as Complete" in detail panel
   - Node turns green with checkmark
   - Overall progress updates automatically

4. **Follow Learning Path**:
   - Solid arrows show required sequence
   - Dotted lines show optional topics
   - Complete prerequisites first for best results

## Node Types

| Type | Color | Purpose |
|------|-------|---------|
| **Core** | Yellow | Essential topics - must learn |
| **Optional** | Beige | Nice-to-have - recommended but not required |
| **Tool** | Green | Practical tools/technologies to learn |
| **Subtopic** | Beige | Detailed drill-down topics |

## Connection Types

| Type | Style | Meaning |
|------|-------|---------|
| **Required** | Solid line with arrow | Must complete source before target |
| **Optional** | Dotted line | Recommended but not required |
| **Related** | Dashed line | Related topics to explore |

## API Endpoints

### Generate Flowchart Roadmap
```
POST /api/roadmap/generate-flowchart
Body: {
  userId: string
  title: string
  goal: string
  assessmentData: object
}
```

### Update Node Progress
```
PUT /api/roadmap/:id/node-progress
Body: {
  nodeId: string
  completed: boolean
}
```

### Get Roadmap (supports both types)
```
GET /api/roadmap/:id
Returns: {
  visualizationType: 'flowchart' | 'linear'
  nodes: [...] // if flowchart
  edges: [...] // if flowchart
  levels: [...] // if linear
}
```

## Database Schema

### Roadmap Document
```typescript
{
  visualizationType: 'flowchart' | 'linear'
  nodes: [
    {
      id: string
      title: string
      description: string
      type: 'core' | 'optional' | 'tool' | 'subtopic'
      position: { x: number, y: number }
      resources: {
        articles: [...]
        documentation: [...]
        tutorials: [...]
        videos: [...]
      }
      practiceProjects: [...]
      interviewQuestions: [...]
      courses: [...]
      completed: boolean
      estimatedHours: number
      prerequisites: string[] // node IDs
      relatedNodes: string[] // node IDs
    }
  ]
  edges: [
    {
      id: string
      source: string // node ID
      target: string // node ID
      type: 'required' | 'optional' | 'related'
      label: string
    }
  ]
  // Legacy fields for backward compatibility
  levels: [...]
  currentLevel: number
  overallProgress: number
}
```

## Benefits

### For Learners
- **Visual Learning**: See the big picture and relationships
- **Flexible Paths**: Choose your own learning sequence
- **Clear Dependencies**: Know what to learn first
- **Comprehensive Resources**: Everything in one place
- **Progress Tracking**: Visual feedback on completion

### For Platform
- **Modern UX**: Matches popular roadmap.sh design
- **Engagement**: Interactive exploration increases engagement
- **Flexibility**: Supports both visual and linear learners
- **Scalability**: Easy to add more node types and features

## Future Enhancements

Potential improvements:
1. **Drag & Drop**: Allow users to rearrange nodes
2. **Custom Nodes**: Let users add their own topics
3. **Collaborative**: Share roadmaps with others
4. **Templates**: Pre-built roadmaps for common paths
5. **Milestones**: Group nodes into phases/milestones
6. **Time Estimates**: Show total time for each path
7. **Skill Trees**: Unlock advanced nodes after completing basics
8. **Export**: Download as image or PDF

## Testing

To test the feature:

1. **Create Flowchart Roadmap**:
   ```
   - Go to Courses & Learning → My Roadmaps
   - Click "Create New Roadmap"
   - Chat with AI or skip
   - Select "Interactive Flowchart"
   - Click "Create My Learning Roadmap"
   ```

2. **Interact with Flowchart**:
   ```
   - Pan by dragging canvas
   - Zoom with mouse wheel
   - Click nodes to view details
   - Mark nodes complete
   - Check progress updates
   ```

3. **Switch Views** (if roadmap has both):
   ```
   - Click "Flowchart View" or "Linear View" toggle
   - Compare different visualizations
   ```

## Troubleshooting

### Flowchart not displaying
- Check `visualizationType` field in database
- Ensure `nodes` and `edges` arrays exist
- Verify node positions are valid numbers

### Nodes overlapping
- AI generates positions, may need adjustment
- Future: Add auto-layout algorithm

### Progress not saving
- Check API endpoint `/api/roadmap/:id/node-progress`
- Verify MongoDB connection
- Check browser console for errors

## Conclusion

The interactive flowchart roadmap feature provides a modern, engaging way for users to visualize and navigate their learning journey. It combines the best of roadmap.sh's visual design with AI-powered content generation and comprehensive learning resources.

Users can now choose the learning style that works best for them - visual flowcharts for big-picture thinkers or linear paths for step-by-step learners.
