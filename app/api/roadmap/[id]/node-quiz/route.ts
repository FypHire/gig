import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Roadmap from '@/models/Roadmap'

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY

// Generate quiz for a specific node
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()
    
    const { nodeId } = await request.json()
    const { id: roadmapId } = await params

    if (!nodeId) {
      return NextResponse.json(
        { success: false, error: 'Node ID is required' },
        { status: 400 }
      )
    }

    // Find the roadmap and node
    const roadmap = await Roadmap.findById(roadmapId)
    
    if (!roadmap) {
      return NextResponse.json(
        { success: false, error: 'Roadmap not found' },
        { status: 404 }
      )
    }

    const node = roadmap.nodes.find((n: any) => n.id === nodeId)
    
    if (!node) {
      return NextResponse.json(
        { success: false, error: 'Node not found' },
        { status: 404 }
      )
    }

    // Generate quiz using AI
    const quiz = await generateNodeQuiz(node)

    if (!quiz) {
      return NextResponse.json(
        { success: false, error: 'Failed to generate quiz' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      quiz
    })

  } catch (error: any) {
    console.error('Error generating node quiz:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}

// Submit quiz answers and update node
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()
    
    const { nodeId, answers, score } = await request.json()
    const { id: roadmapId } = await params

    if (!nodeId || !answers || score === undefined) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Find the roadmap
    const roadmap = await Roadmap.findById(roadmapId)
    
    if (!roadmap) {
      return NextResponse.json(
        { success: false, error: 'Roadmap not found' },
        { status: 404 }
      )
    }

    // Find and update the node
    const nodeIndex = roadmap.nodes.findIndex((n: any) => n.id === nodeId)
    
    if (nodeIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'Node not found' },
        { status: 404 }
      )
    }

    // Update node with quiz results
    roadmap.nodes[nodeIndex].quizTaken = true
    roadmap.nodes[nodeIndex].quizScore = score
    
    // Mark as completed if score >= 70%
    if (score >= 70) {
      roadmap.nodes[nodeIndex].completed = true
    }

    // Recalculate overall progress
    const totalNodes = roadmap.nodes.length
    const completedNodes = roadmap.nodes.filter((n: any) => n.completed).length
    roadmap.overallProgress = Math.round((completedNodes / totalNodes) * 100)

    await roadmap.save()

    return NextResponse.json({
      success: true,
      message: score >= 70 ? 'Quiz passed! Node completed.' : 'Quiz submitted. Try again to pass.',
      score,
      passed: score >= 70,
      overallProgress: roadmap.overallProgress
    })

  } catch (error: any) {
    console.error('Error submitting node quiz:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}

async function generateNodeQuiz(node: any) {
  try {
    const prompt = `Generate a 10-question multiple choice quiz for: ${node.title}

Description: ${node.description}

Create 10 MCQ questions. Each question:
- 4 options
- 1 correct answer (index 0-3)
- Short explanation (1 sentence)

Return ONLY valid JSON:
{
  "questions": [
    {
      "question": "Question?",
      "options": ["A", "B", "C", "D"],
      "correctAnswer": 0,
      "explanation": "Short reason"
    }
  ]
}

CRITICAL: Keep explanations SHORT (max 15 words). Return ONLY JSON, no markdown.`

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
        'X-Title': 'FYPHire Node Quiz'
      },
      body: JSON.stringify({
        model: 'meta-llama/llama-3.2-3b-instruct:free',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        max_tokens: 8000
      })
    })

    if (!response.ok) {
      throw new Error(`OpenRouter API error: ${response.statusText}`)
    }

    const data = await response.json()
    const content = data.choices[0]?.message?.content

    if (!content) {
      throw new Error('No content in AI response')
    }

    // Parse JSON
    let quizData
    try {
      let cleanContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
      
      // Extract JSON object
      const jsonMatch = cleanContent.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        cleanContent = jsonMatch[0]
      }
      
      // Check if JSON is incomplete
      if (!cleanContent.endsWith('}')) {
        console.warn('Incomplete JSON detected, attempting to fix...')
        // Try to close the JSON properly
        const questionsMatch = cleanContent.match(/"questions":\s*\[([\s\S]*)/)
        if (questionsMatch) {
          // Count complete question objects
          const completeQuestions = (cleanContent.match(/\{"question":/g) || []).length
          const closedQuestions = (cleanContent.match(/\}\s*,?\s*\{/g) || []).length + 1
          
          if (completeQuestions > closedQuestions) {
            // Add missing closing braces
            cleanContent += '"}]}'
          } else {
            cleanContent += ']}'
          }
        }
      }
      
      quizData = JSON.parse(cleanContent)
    } catch (parseError: any) {
      console.error('Failed to parse quiz response:', content.substring(0, 500))
      console.error('Parse error:', parseError.message)
      throw new Error('Invalid JSON response from AI: ' + parseError.message)
    }

    // Validate quiz structure
    if (!quizData.questions || !Array.isArray(quizData.questions) || quizData.questions.length === 0) {
      throw new Error('Invalid quiz structure: no questions found')
    }

    // Ensure we have at least 5 questions
    if (quizData.questions.length < 5) {
      console.warn(`Only ${quizData.questions.length} questions generated, expected 10`)
    }

    // Validate each question has required fields
    quizData.questions = quizData.questions.filter((q: any) => {
      return q.question && 
             q.options && 
             Array.isArray(q.options) && 
             q.options.length === 4 && 
             q.correctAnswer !== undefined &&
             q.explanation
    })

    if (quizData.questions.length === 0) {
      throw new Error('No valid questions after validation')
    }

    console.log(`Quiz generated with ${quizData.questions.length} questions`)

    return quizData

  } catch (error: any) {
    console.error('Error generating quiz:', error)
    return null
  }
}
