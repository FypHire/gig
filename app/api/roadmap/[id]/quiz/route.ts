import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Roadmap from '@/models/Roadmap'

// POST - Generate quiz for completed level
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params
  try {
    await dbConnect()

    const body = await request.json()
    const { levelIndex } = body

    const roadmap = await Roadmap.findById(params.id)
    if (!roadmap) {
      return NextResponse.json(
        { success: false, error: 'Roadmap not found' },
        { status: 404 }
      )
    }

    const level = roadmap.levels[levelIndex]
    if (!level) {
      return NextResponse.json(
        { success: false, error: 'Level not found' },
        { status: 404 }
      )
    }

    // Generate quiz with AI
    const apiKey = process.env.OPENROUTER_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { success: false, error: 'AI service not configured' },
        { status: 500 }
      )
    }

    const prompt = `Create a 5-question quiz to assess understanding of: ${level.title}

Description: ${level.description}

Courses completed:
${level.courses.map((c: any) => `- ${c.title}`).join('\n')}

Create 5 multiple-choice questions (4 options each, 1 correct).

Format as JSON:
{
  "questions": [
    {
      "question": "Question text",
      "options": ["A", "B", "C", "D"],
      "correctAnswer": 0,
      "explanation": "Why this is correct"
    }
  ]
}

Only return JSON, no additional text.`

    console.log('🎯 [QUIZ] Generating quiz for level:', level.title)
    
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
        'X-Title': 'FYPHire Quiz Generation'
      },
      body: JSON.stringify({
        model: 'nvidia/nemotron-nano-12b-v2-vl:free',
        messages: [{ role: 'user', content: prompt }]
      })
    })

    console.log('📊 [QUIZ] OpenRouter response status:', response.status)

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error('❌ [QUIZ] OpenRouter error:', errorData)
      throw new Error(`OpenRouter API error: ${response.status}`)
    }

    const data = await response.json()
    console.log('📦 [QUIZ] AI response received')
    
    let quiz

    try {
      const text = data.choices[0].message.content
      console.log('📝 [QUIZ] AI response text:', text.substring(0, 200))
      
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (!jsonMatch) {
        console.error('❌ [QUIZ] No JSON found in response')
        throw new Error('No JSON found in AI response')
      }
      
      quiz = JSON.parse(jsonMatch[0])
      console.log('✅ [QUIZ] Quiz parsed successfully, questions:', quiz.questions?.length)
      
      if (!quiz.questions || quiz.questions.length === 0) {
        throw new Error('No questions generated')
      }
    } catch (parseError) {
      console.error('❌ [QUIZ] Parse error:', parseError)
      throw new Error('Failed to parse quiz from AI response')
    }

    return NextResponse.json({
      success: true,
      data: quiz
    })

  } catch (error: any) {
    console.error('Error generating quiz:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to generate quiz' },
      { status: 500 }
    )
  }
}

// PUT - Submit quiz answers
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params
  try {
    await dbConnect()

    const body = await request.json()
    const { levelIndex, answers, questions } = body

    const roadmap = await Roadmap.findById(params.id)
    if (!roadmap) {
      return NextResponse.json(
        { success: false, error: 'Roadmap not found' },
        { status: 404 }
      )
    }

    // Calculate score
    let correct = 0
    questions.forEach((q: any, i: number) => {
      if (answers[i] === q.correctAnswer) {
        correct++
      }
    })

    const score = Math.round((correct / questions.length) * 100)

    // Update roadmap
    roadmap.levels[levelIndex].quizTaken = true
    roadmap.levels[levelIndex].quizScore = score
    roadmap.levels[levelIndex].quizQuestions = questions

    await roadmap.save()

    return NextResponse.json({
      success: true,
      data: {
        score,
        correct,
        total: questions.length,
        passed: score >= 70
      }
    })

  } catch (error: any) {
    console.error('Error submitting quiz:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to submit quiz' },
      { status: 500 }
    )
  }
}
