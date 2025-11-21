# Flowchart Roadmap UI Guide

## User Journey

### 1. Creating a Flowchart Roadmap

**Step 1: Navigate to Roadmaps**
```
Dashboard → Courses & Learning → My Roadmaps Tab
```

**Step 2: Start Creation**
```
Click "Create New Roadmap" button
```

**Step 3: Chat with AI (Optional)**
```
AI: "Hi! What would you like to learn?"
User: "I want to become a frontend developer"
AI: "Great! What's your current level?"
User: "Complete beginner"
AI: "How much time can you dedicate?"
User: "10 hours per week"
```

**Step 4: Choose Visualization Type**
```
┌─────────────────────────────────────────┐
│ Choose your roadmap style:              │
├─────────────────────────────────────────┤
│  🗺️                    📚               │
│  Interactive          Linear            │
│  Flowchart            Path              │
│  Visual roadmap.sh    Step-by-step      │
│  style                levels            │
│  [SELECTED]           [ ]               │
└─────────────────────────────────────────┘
```

**Step 5: Generate**
```
Click "Create My Learning Roadmap"
AI generates 15-25 interconnected nodes
```

### 2. Viewing the Flowchart

**Main Canvas**
```
┌────────────────────────────────────────────────────────────┐
│  [Zoom In] [Zoom Out] [Reset]          Legend:             │
│                                        🟨 Core Topic        │
│                                        🟧 Optional          │
│                                        🟩 Tool              │
│                                        ✅ Completed         │
├────────────────────────────────────────────────────────────┤
│                                                             │
│                    ┌──────────────┐                        │
│                    │   Internet   │ ← Yellow (Core)        │
│                    │   Basics     │                        │
│                    └──────┬───────┘                        │
│                           │                                 │
│                           ↓                                 │
│              ┌────────────┴────────────┐                   │
│              ↓                         ↓                    │
│      ┌──────────────┐          ┌──────────────┐           │
│      │     HTML     │          │     CSS      │           │
│      └──────┬───────┘          └──────┬───────┘           │
│             │                         │                    │
│             └──────────┬──────────────┘                    │
│                        ↓                                    │
│                ┌──────────────┐                            │
│                │  JavaScript  │                            │
│                └──────┬───────┘                            │
│                       │                                     │
│                       ↓                                     │
│                ┌──────────────┐                            │
│                │    React     │                            │
│                └──────────────┘                            │
│                                                             │
│  [Drag to pan, scroll to zoom]                            │
└────────────────────────────────────────────────────────────┘
```

### 3. Node Detail Panel

**When clicking a node:**
```
┌─────────────────────────────────────────────────────────┐
│  [X Close]                                              │
│                                                         │
│  🟨 Core Topic                          ✅ Completed   │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│                                                         │
│  JavaScript                                             │
│  ⏱️ ~40 hours                                          │
│                                                         │
│  Programming language for web interactivity. Learn     │
│  syntax, DOM manipulation, events, async programming,  │
│  and ES6+ features.                                    │
│                                                         │
│  [✓ Mark as Complete]                                  │
│                                                         │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│                                                         │
│  📋 Prerequisites                                       │
│  Complete these topics first:                          │
│  ✅ HTML    ✅ CSS                                     │
│                                                         │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│                                                         │
│  📚 Free Resources                          [▼]        │
│                                                         │
│  📄 Articles                                           │
│  • JavaScript Basics                                   │
│    Introduction to JavaScript                          │
│    [🔗 Open]                                           │
│                                                         │
│  📖 Documentation                                      │
│  • JavaScript Reference                                │
│    Complete JavaScript documentation                   │
│    [🔗 Open]                                           │
│                                                         │
│  💻 Tutorials                                          │
│  • JavaScript30                                        │
│    30 day vanilla JS coding challenge                  │
│    [🔗 Open]                                           │
│                                                         │
│  🎥 Video Courses                                      │
│  • [YouTube] JavaScript Full Course                    │
│    Complete beginner to advanced                       │
│    [🔗 Watch]                                          │
│                                                         │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│                                                         │
│  💻 Practice Projects                       [▼]        │
│                                                         │
│  • Todo App                          [Beginner]        │
│    Build a todo list with add, delete, and filter     │
│                                                         │
│  • Weather App                       [Intermediate]    │
│    Create a weather app using a public API            │
│                                                         │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│                                                         │
│  💬 Interview Questions                     [▼]        │
│                                                         │
│  Q: What is the difference between let, const, var?   │
│  A: var is function-scoped and hoisted, let is        │
│     block-scoped and not hoisted, const is            │
│     block-scoped and cannot be reassigned.            │
│                                                         │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│                                                         │
│  🔗 Related Topics                                     │
│  You might also want to explore:                       │
│  TypeScript    Node.js    React                        │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### 4. Progress Tracking

**Roadmap Card (in list view)**
```
┌─────────────────────────────────────────────────────┐
│  Frontend Developer Roadmap                         │
│                                                     │
│  A comprehensive roadmap to become a proficient     │
│  Frontend Developer                                 │
│                                                     │
│  8 topics                    ████████░░░░  65%     │
└─────────────────────────────────────────────────────┘
```

**Completed Node**
```
┌──────────────┐
│   ✅         │ ← Green checkmark badge
│  JavaScript  │ ← Green background
└──────────────┘
```

**Incomplete Node**
```
┌──────────────┐
│  TypeScript  │ ← Yellow/Beige/Green based on type
└──────────────┘
```

### 5. View Toggle

**If roadmap has both formats:**
```
┌─────────────────────────────────────────────────────┐
│  [🗺️ Flowchart View]  [📚 Linear View]            │
│   ▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔                                │
└─────────────────────────────────────────────────────┘
```

## Color Scheme

### Node Colors
- **Core Topics**: `bg-yellow-400` (Bright Yellow) - #FACC15
- **Optional Topics**: `bg-amber-100` (Light Amber) - #FEF3C7
- **Tools**: `bg-green-400` (Bright Green) - #4ADE80
- **Subtopics**: `bg-orange-100` (Light Orange) - #FFEDD5
- **Completed**: `bg-green-100` with green border - #DCFCE7

### Connection Colors
- **Required**: Blue `#3B82F6` - Solid line with arrow
- **Optional**: Gray `#9CA3AF` - Dotted line
- **Related**: Light Gray `#D1D5DB` - Dashed line

## Interactions

### Mouse Actions
| Action | Result |
|--------|--------|
| Click node | Open detail panel |
| Drag canvas | Pan view |
| Scroll wheel | Zoom in/out |
| Click outside panel | Close panel |

### Keyboard Shortcuts (Future)
| Key | Action |
|-----|--------|
| Esc | Close detail panel |
| Space + Drag | Pan canvas |
| + / - | Zoom in/out |
| 0 | Reset view |

## Responsive Design

### Desktop (1024px+)
- Full flowchart canvas
- Side panel for node details
- All controls visible

### Tablet (768px - 1023px)
- Smaller canvas
- Overlay panel for node details
- Simplified controls

### Mobile (< 768px)
- Vertical scrolling flowchart
- Full-screen node details
- Touch gestures for pan/zoom

## Accessibility

### Features
- ✅ Keyboard navigation
- ✅ Screen reader support
- ✅ High contrast mode
- ✅ Focus indicators
- ✅ ARIA labels

### ARIA Labels
```html
<div role="button" aria-label="JavaScript node, core topic, not completed">
<div role="dialog" aria-label="Node details for JavaScript">
<button aria-label="Mark JavaScript as complete">
```

## Performance

### Optimizations
- Lazy load node details
- Virtual scrolling for large roadmaps
- Debounced pan/zoom
- Memoized node rendering
- Optimistic UI updates

### Limits
- Max 50 nodes per roadmap
- Max 100 edges per roadmap
- Auto-simplify for large roadmaps

## Error States

### No Nodes
```
┌─────────────────────────────────────────┐
│  🗺️                                     │
│  No topics in this roadmap              │
│  Try creating a new roadmap             │
└─────────────────────────────────────────┘
```

### Failed to Load
```
┌─────────────────────────────────────────┐
│  ⚠️                                      │
│  Failed to load roadmap                 │
│  [Retry]                                │
└─────────────────────────────────────────┘
```

### Generation Error
```
┌─────────────────────────────────────────┐
│  ❌                                      │
│  Failed to generate roadmap             │
│  Please try again or contact support    │
│  [Try Again]                            │
└─────────────────────────────────────────┘
```

## Tips for Users

### Getting Started
1. Start with core topics (yellow nodes)
2. Complete prerequisites before moving forward
3. Use the detail panel to access resources
4. Mark nodes complete as you learn
5. Explore optional topics based on interest

### Best Practices
- Follow the arrows for optimal learning path
- Complete practice projects to reinforce learning
- Review interview questions regularly
- Bookmark useful resources
- Track your progress weekly

### Pro Tips
- Use zoom to focus on specific areas
- Pan to see the big picture
- Click related nodes to explore connections
- Export progress for your resume
- Share roadmap with study groups

## Future Enhancements

### Planned Features
- [ ] Custom node creation
- [ ] Drag & drop node positioning
- [ ] Collaborative roadmaps
- [ ] Progress sharing
- [ ] Roadmap templates
- [ ] Export as image/PDF
- [ ] Mobile app
- [ ] Offline mode
- [ ] Gamification (badges, streaks)
- [ ] AI-powered recommendations

### Community Requests
- [ ] Multiple learning paths
- [ ] Time-based milestones
- [ ] Skill assessments
- [ ] Mentor matching
- [ ] Study groups
- [ ] Resource ratings
- [ ] Custom themes
- [ ] Dark mode enhancements
