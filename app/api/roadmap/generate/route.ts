import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import User from '@/models/User'
import Roadmap from '@/models/Roadmap'

// Generate roadmap with AI and search for courses
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, conversationHistory, assessmentData } = body

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      )
    }

    await dbConnect()

    const user = await User.findById(userId).lean()
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      )
    }

    const apiKey = process.env.OPENROUTER_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { success: false, error: 'AI service not configured' },
        { status: 500 }
      )
    }

    // Generate roadmap structure with AI
    const prompt = `Based on the conversation, create a detailed learning roadmap for ${user.name}.

Conversation Summary:
${conversationHistory.map((msg: any) => `${msg.role}: ${msg.content}`).join('\n')}

Create a comprehensive roadmap with 4-6 levels. For each level, provide:

1. **Title** - Clear level name
2. **Description** - What they'll learn (2-3 sentences)
3. **Key Concepts** - 5-7 important concepts to master
4. **Learning Objectives** - 3-5 specific skills they'll gain
5. **Resources** - Curated learning materials:
   - 2-3 Articles (with title, URL, description)
   - 2-3 Documentation links (official docs)
   - 2-3 Tutorial links
6. **Practice Projects** - 2-3 hands-on projects (title, description, difficulty: beginner/intermediate/advanced)
7. **Interview Questions** - 5 common interview questions with detailed answers
8. **Search Queries** - 2-3 queries for finding video courses

Format as JSON:
{
  "title": "Roadmap title",
  "goal": "Learning goal",
  "description": "Overall description",
  "levels": [
    {
      "title": "Level title",
      "description": "What they'll learn",
      "keyConcepts": ["concept1", "concept2", ...],
      "learningObjectives": ["objective1", "objective2", ...],
      "resources": {
        "articles": [{"title": "...", "url": "https://...", "description": "..."}],
        "documentation": [{"title": "...", "url": "https://...", "description": "..."}],
        "tutorials": [{"title": "...", "url": "https://...", "description": "..."}]
      },
      "practiceProjects": [{"title": "...", "description": "...", "difficulty": "beginner"}],
      "interviewQuestions": [{"question": "...", "answer": "..."}],
      "searchQueries": ["query1", "query2"],
      "order": 1
    }
  ]
}

IMPORTANT: Use real, working URLs from reputable sources (MDN, official docs, dev.to, medium, etc.). Only return valid JSON, no additional text.`

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
        'X-Title': 'FYPHire Roadmap Generation'
      },
      body: JSON.stringify({
        model: 'nvidia/nemotron-nano-12b-v2-vl:free',
        messages: [{ role: 'user', content: prompt }]
      })
    })

    if (!response.ok) {
      throw new Error(`OpenRouter API error: ${response.status}`)
    }

    const data = await response.json()
    let roadmapStructure

    try {
      const text = data.choices[0].message.content
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      roadmapStructure = JSON.parse(jsonMatch ? jsonMatch[0] : text)
    } catch (parseError) {
      console.error('Failed to parse AI response:', data.choices[0].message.content)
      throw new Error('Failed to generate roadmap structure')
    }

    // Search for courses for each level
    const levelsWithCourses = await Promise.all(
      roadmapStructure.levels.map(async (level: any) => {
        const courses = []
        const seenIds = new Set()
        
        // Search for courses using each query
        for (const query of level.searchQueries.slice(0, 2)) {
          try {
            const searchResponse = await fetch(
              `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/api/courses/search?query=${encodeURIComponent(query)}&limit=3`
            )
            
            if (searchResponse.ok) {
              const searchData = await searchResponse.json()
              if (searchData.success && searchData.data.length > 0) {
                // Add only unique courses
                for (const course of searchData.data.slice(0, 2)) {
                  if (!seenIds.has(course.id) && courses.length < 3) {
                    courses.push(course)
                    seenIds.add(course.id)
                  }
                }
              }
            }
          } catch (error) {
            console.error(`Error searching for courses: ${query}`, error)
          }
        }

        return {
          title: level.title,
          description: level.description,
          keyConcepts: level.keyConcepts || [],
          learningObjectives: level.learningObjectives || [],
          resources: level.resources || { articles: [], documentation: [], tutorials: [] },
          practiceProjects: level.practiceProjects || [],
          interviewQuestions: level.interviewQuestions || [],
          courses: courses.map((course: any) => ({
            id: course.id,
            title: course.title,
            description: course.description,
            thumbnail: course.thumbnail,
            platform: course.platform,
            url: course.url,
            instructor: course.instructor,
            duration: course.duration,
            completed: false
          })),
          completed: false,
          quizTaken: false,
          quizScore: null,
          order: level.order
        }
      })
    )

    // Save roadmap to database
    const roadmap = await Roadmap.create({
      userId: user._id,
      title: roadmapStructure.title,
      goal: roadmapStructure.goal,
      description: roadmapStructure.description,
      assessmentData: assessmentData || {},
      levels: levelsWithCourses,
      currentLevel: 0,
      overallProgress: 0,
      status: 'active'
    })

    return NextResponse.json({
      success: true,
      data: roadmap
    })

  } catch (error: any) {
    console.error('Error generating roadmap:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to generate roadmap' },
      { status: 500 }
    )
  }
}
