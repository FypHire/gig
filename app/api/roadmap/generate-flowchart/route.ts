import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Roadmap from '@/models/Roadmap'

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY

export async function POST(request: NextRequest) {
  try {
    await connectDB()
    
    const body = await request.json()
    const { userId, conversationHistory, assessmentData } = body

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      )
    }

    // Extract learning goal from conversation
    const conversationText = conversationHistory
      ?.map((msg: any) => `${msg.role}: ${msg.content}`)
      .join('\n') || ''

    // Generate flowchart structure using AI
    const flowchartData = await generateFlowchartWithAI(conversationText, assessmentData)

    if (!flowchartData) {
      return NextResponse.json(
        { success: false, error: 'Failed to generate roadmap flowchart' },
        { status: 500 }
      )
    }

    // Create roadmap with flowchart structure
    console.log('Creating roadmap with data:', {
      userId,
      title: flowchartData.title,
      nodeCount: flowchartData.nodes.length,
      edgeCount: flowchartData.edges.length
    })

    const roadmap = await Roadmap.create({
      userId,
      title: flowchartData.title,
      goal: flowchartData.goal,
      description: flowchartData.description,
      assessmentData: assessmentData || {},
      visualizationType: 'flowchart',
      nodes: flowchartData.nodes,
      edges: flowchartData.edges,
      levels: [], // Empty for flowchart type
      currentLevel: 0,
      overallProgress: 0,
      status: 'active'
    })

    console.log('Roadmap created successfully:', roadmap._id)

    return NextResponse.json({
      success: true,
      message: 'Flowchart roadmap generated successfully',
      roadmap
    })

  } catch (error: any) {
    console.error('Error generating flowchart roadmap:', error)
    
    // Log validation errors in detail
    if (error.name === 'ValidationError') {
      console.error('Validation errors:', JSON.stringify(error.errors, null, 2))
    }
    
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}

async function generateFlowchartWithAI(conversationText: string, assessmentData: any) {
  try {
    const prompt = `You are an expert learning path designer. Based on the following conversation, create a comprehensive, interactive flowchart-style learning roadmap.

Conversation:
${conversationText}

Assessment Data:
Current Level: ${assessmentData?.currentLevel || 'Beginner'}
Learning Goal: ${assessmentData?.learningGoal || 'Master the fundamentals'}
Time Commitment: ${assessmentData?.timeCommitment || '10 hours/week'}

Create a roadmap.sh-style flowchart with nodes and connections. The flowchart should:

1. **Node Types** (MUST use ONLY these exact values):
   - "core": Essential topics (yellow) - must learn
   - "optional": Nice-to-have topics (beige) - recommended but not required
   - "tool": Tools/technologies (green) - practical tools to learn
   - "subtopic": Detailed subtopics (beige) - drill-down topics
   
   IMPORTANT: The "type" field MUST be one of: "core", "optional", "tool", or "subtopic". Do NOT use any other values like "project", "advanced", etc.

2. **Structure**:
   - Start with foundational concepts at the top
   - Progress to intermediate and advanced topics
   - Show clear learning paths with dependencies
   - Include parallel learning tracks where applicable
   - Add tool nodes for practical technologies

3. **Each Node Must Include**:
   - Unique ID (e.g., "node-1", "node-2")
   - Title (concise, 2-4 words)
   - Description (2-3 sentences explaining the topic)
   - Type (core/optional/tool/subtopic)
   - Position (x, y coordinates for layout - use grid: x: 0-1000, y: 0-2000)
   - Resources (3-5 articles, 2-3 documentation links, 2-3 tutorials)
   - Practice projects (2-3 hands-on projects)
   - Interview questions (3-5 common questions with answers)
   - Estimated hours to complete
   - Prerequisites (array of node IDs that should be learned first)
   - Related nodes (array of node IDs for optional/related topics)

4. **Connections (Edges)**:
   - "required": Solid line - must complete source before target
   - "optional": Dotted line - recommended but not required
   - "related": Dashed line - related topics

CRITICAL: Return ONLY valid JSON. No markdown, no code blocks, no extra text. Follow this EXACT structure:

{
  "title": "Roadmap title based on the conversation",
  "goal": "Main learning goal extracted from conversation",
  "description": "Brief overview of the entire roadmap (2-3 sentences)",
  "nodes": [
    {
      "id": "node-1",
      "title": "Topic Name",
      "description": "Detailed description of what this topic covers",
      "type": "core",
      "category": "Category Name",
      "position": { "x": 500, "y": 100 },
      "resources": {
        "articles": [
          { "title": "Article Title", "url": "https://example.com", "description": "What you'll learn" }
        ],
        "documentation": [
          { "title": "Official Docs", "url": "https://docs.example.com", "description": "Reference guide" }
        ],
        "tutorials": [
          { "title": "Tutorial Name", "url": "https://tutorial.com", "description": "Step-by-step guide" }
        ],
        "videos": [
          { "title": "Video Title", "url": "https://youtube.com/watch?v=xxx", "description": "Video description", "platform": "YouTube" }
        ]
      },
      "practiceProjects": [
        { "title": "Project Name", "description": "Build something practical", "difficulty": "Beginner" }
      ],
      "interviewQuestions": [
        { "question": "Common interview question?", "answer": "Detailed answer with explanation" }
      ],
      "courses": [],
      "completed": false,
      "estimatedHours": 10,
      "prerequisites": [],
      "relatedNodes": ["node-2"]
    }
  ],
  "edges": [
    {
      "id": "edge-1",
      "source": "node-1",
      "target": "node-2",
      "type": "required",
      "label": "Learn next"
    }
  ]
}

IMPORTANT RULES:
1. Create 10-15 nodes (not more!) with proper connections
2. Keep descriptions SHORT (1-2 sentences max)
3. Include 2-3 resources per type (not more!)
4. Include 1-2 practice projects per node (not more!)
5. Include 2-3 interview questions per node (not more!)
6. Keep "nodes" and "edges" as SEPARATE arrays
7. Do NOT mix nodes and edges in the same array
8. Do NOT add extra fields like "leadTimeEstimates" or "optimal_learning_time"
9. Return ONLY the JSON object, nothing else
10. Make sure the JSON is COMPLETE and VALID`

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
        'X-Title': 'FYPHire Learning Roadmap'
      },
      body: JSON.stringify({
        model: 'meta-llama/llama-3.2-3b-instruct:free',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 16000
      })
    })

    if (!response.ok) {
      throw new Error(`OpenRouter API error: ${response.statusText}`)
    }

    const data = await response.json()
    const content = data.choices[0]?.message?.content

    if (!content) {
      console.error('No content in AI response:', data)
      throw new Error('No content in AI response')
    }

    console.log('AI response length:', content.length)
    console.log('AI response preview:', content.substring(0, 200))

    // Parse JSON response
    let flowchartData
    try {
      // Remove markdown code blocks if present
      let cleanContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
      
      // Try to extract just the JSON object if there's extra text
      const jsonMatch = cleanContent.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        cleanContent = jsonMatch[0]
      }
      
      // Check if JSON is complete
      if (!cleanContent.endsWith('}')) {
        console.warn('Incomplete JSON detected - response may have been cut off')
      }
      
      flowchartData = JSON.parse(cleanContent)
    } catch (parseError: any) {
      console.error('Failed to parse AI response (first 500 chars):', content.substring(0, 500))
      console.error('Parse error:', parseError.message)
      throw new Error('Invalid JSON response from AI: ' + parseError.message)
    }
    
    // Fix common AI mistakes - separate nodes and edges if mixed
    if (flowchartData.nodes && Array.isArray(flowchartData.nodes)) {
      const actualNodes = []
      const actualEdges = flowchartData.edges || []
      
      for (const item of flowchartData.nodes) {
        if (item.id && item.id.startsWith('edge-')) {
          // This is an edge, not a node
          actualEdges.push(item)
        } else if (item.id && item.id.startsWith('node-')) {
          // This is a node
          actualNodes.push(item)
        }
      }
      
      flowchartData.nodes = actualNodes
      flowchartData.edges = actualEdges
    }

    // Validate structure
    if (!flowchartData.title || !flowchartData.goal) {
      throw new Error('Invalid flowchart structure: missing title or goal')
    }

    if (!flowchartData.nodes || !Array.isArray(flowchartData.nodes) || flowchartData.nodes.length === 0) {
      throw new Error('Invalid flowchart structure: missing nodes')
    }

    if (!flowchartData.edges || !Array.isArray(flowchartData.edges)) {
      throw new Error('Invalid flowchart structure: missing edges')
    }

    // Validate and fix node types
    const validTypes = ['core', 'optional', 'tool', 'subtopic']
    flowchartData.nodes = flowchartData.nodes.map((node: any) => {
      // Fix invalid types
      if (!validTypes.includes(node.type)) {
        console.warn(`Invalid node type "${node.type}" for node "${node.title}", defaulting to "optional"`)
        node.type = 'optional'
      }
      return node
    })

    return flowchartData

  } catch (error: any) {
    console.error('Error in AI generation:', error)
    return null
  }
}
