import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import User from '@/models/User'
import CourseRecommendation from '@/models/CourseRecommendation'

// Get cached recommendations
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      )
    }

    await dbConnect()

    // Check for cached recommendations
    const cached = await CourseRecommendation.findOne({ userId }).lean()
    
    if (cached) {
      return NextResponse.json({
        success: true,
        data: {
          recommendations: cached.recommendations,
          userSkills: cached.userSkills,
          analysisDate: cached.analysisDate,
          cached: true
        }
      })
    }

    return NextResponse.json({
      success: true,
      data: {
        recommendations: [],
        cached: false
      }
    })

  } catch (error: any) {
    console.error('Error fetching cached recommendations:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch recommendations' },
      { status: 500 }
    )
  }
}

// AI-powered course recommendations based on user skills
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, skills, goal, forceRefresh } = body

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      )
    }

    await dbConnect()

    // Check for cached recommendations (unless force refresh)
    if (!forceRefresh) {
      const cached = await CourseRecommendation.findOne({ userId }).lean()
      if (cached) {
        // Return cached if less than 7 days old
        const daysSinceAnalysis = (Date.now() - new Date(cached.analysisDate).getTime()) / (1000 * 60 * 60 * 24)
        if (daysSinceAnalysis < 7) {
          return NextResponse.json({
            success: true,
            data: {
              recommendations: cached.recommendations,
              userSkills: cached.userSkills,
              analysisDate: cached.analysisDate,
              cached: true
            }
          })
        }
      }
    }

    // Get user data
    const user = await User.findById(userId).lean()
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      )
    }

    // Use OpenRouter AI for recommendations
    const apiKey = process.env.OPENROUTER_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { success: false, error: 'AI service not configured' },
        { status: 500 }
      )
    }

    // Build context from user profile
    const userSkills = skills || user.skills || []
    const userExperience = user.experience || []
    const userEducation = user.education || []

    const prompt = `You are a career development and learning advisor. Based on the following user profile, recommend the next courses they should take to advance their career.

User Profile:
- Current Skills: ${userSkills.join(', ') || 'None specified'}
- Experience: ${userExperience.length} positions
- Education: ${userEducation.length} degrees/certifications
${goal ? `- Career Goal: ${goal}` : ''}

Provide 5-7 specific course recommendations that will help them:
1. Fill skill gaps
2. Advance to the next level
3. Stay current with industry trends
4. Achieve their career goals

For each recommendation, provide:
- Course topic/title
- Why it's recommended (based on their current skills)
- Skill level (Beginner/Intermediate/Advanced)
- Estimated time commitment
- Key skills they'll gain

Format your response as a JSON array with this structure:
[
  {
    "topic": "Course topic",
    "reason": "Why this course is recommended",
    "level": "Beginner/Intermediate/Advanced",
    "duration": "Estimated time",
    "skills": ["skill1", "skill2", "skill3"],
    "priority": "High/Medium/Low"
  }
]

Only return the JSON array, no additional text.`

    // Call OpenRouter API
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
        'X-Title': 'FYPHire Course Recommendations'
      },
      body: JSON.stringify({
        model: 'nvidia/nemotron-nano-12b-v2-vl:free',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ]
      })
    })

    if (!response.ok) {
      throw new Error(`OpenRouter API error: ${response.status}`)
    }

    const data = await response.json()
    const text = data.choices[0].message.content

    // Parse AI response
    let recommendations
    try {
      // Extract JSON from response
      const jsonMatch = text.match(/\[[\s\S]*\]/)
      if (jsonMatch) {
        recommendations = JSON.parse(jsonMatch[0])
      } else {
        recommendations = JSON.parse(text)
      }
    } catch (parseError) {
      console.error('Failed to parse AI response:', text)
      // Fallback recommendations
      recommendations = generateFallbackRecommendations(userSkills)
    }

    // Save to database (upsert)
    await CourseRecommendation.findOneAndUpdate(
      { userId },
      {
        userId,
        recommendations,
        userSkills,
        analysisDate: new Date()
      },
      { upsert: true, new: true }
    )

    return NextResponse.json({
      success: true,
      data: {
        recommendations,
        userSkills,
        analysisDate: new Date().toISOString(),
        cached: false
      }
    })

  } catch (error: any) {
    console.error('Error generating recommendations:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to generate recommendations' },
      { status: 500 }
    )
  }
}

// Fallback recommendations if AI fails
function generateFallbackRecommendations(skills: string[]) {
  const hasWebDev = skills.some(s => 
    ['javascript', 'react', 'html', 'css', 'node'].some(tech => 
      s.toLowerCase().includes(tech)
    )
  )

  const hasPython = skills.some(s => s.toLowerCase().includes('python'))
  const hasDataScience = skills.some(s => 
    ['data', 'machine learning', 'ai', 'ml'].some(tech => 
      s.toLowerCase().includes(tech)
    )
  )

  const recommendations = []

  if (hasWebDev) {
    recommendations.push({
      topic: 'Advanced React Patterns and Performance',
      reason: 'Build on your React knowledge with advanced patterns',
      level: 'Intermediate',
      duration: '4-6 weeks',
      skills: ['React Hooks', 'Performance Optimization', 'State Management'],
      priority: 'High'
    })
  }

  if (hasPython) {
    recommendations.push({
      topic: 'Python for Data Science and Machine Learning',
      reason: 'Expand your Python skills into high-demand areas',
      level: 'Intermediate',
      duration: '6-8 weeks',
      skills: ['Pandas', 'NumPy', 'Scikit-learn', 'Data Analysis'],
      priority: 'High'
    })
  }

  // Always recommend these trending skills
  recommendations.push(
    {
      topic: 'Cloud Computing with AWS/Azure',
      reason: 'Cloud skills are essential for modern development',
      level: 'Beginner',
      duration: '4-6 weeks',
      skills: ['AWS', 'Cloud Architecture', 'DevOps'],
      priority: 'Medium'
    },
    {
      topic: 'System Design and Architecture',
      reason: 'Critical for senior roles and technical interviews',
      level: 'Advanced',
      duration: '8-10 weeks',
      skills: ['Scalability', 'Microservices', 'Design Patterns'],
      priority: 'High'
    }
  )

  return recommendations
}
