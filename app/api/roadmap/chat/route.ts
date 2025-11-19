import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import User from '@/models/User'

// AI Chat for roadmap creation
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, message, conversationHistory } = body

    if (!userId || !message) {
      return NextResponse.json(
        { success: false, error: 'User ID and message are required' },
        { status: 400 }
      )
    }

    await dbConnect()

    // Get user data
    const user = await User.findById(userId).lean()
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      )
    }

    // Use OpenRouter AI
    const apiKey = process.env.OPENROUTER_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { success: false, error: 'AI service not configured' },
        { status: 500 }
      )
    }

    // Build conversation context
    const systemPrompt = `You are an expert learning advisor helping ${user.name} create a personalized learning roadmap.

User's Current Skills: ${user.skills?.join(', ') || 'None specified'}
User's Experience: ${user.experience?.length || 0} positions
User's Education: ${user.education?.length || 0} degrees

IMPORTANT INSTRUCTIONS:
1. First, ask 2-3 clarifying questions to understand:
   - Their specific learning goal
   - Current knowledge level
   - Time commitment
   - Learning preferences

2. Keep responses SHORT and conversational (2-3 sentences max)

3. Ask ONE question at a time

4. After getting enough information (usually after 2-3 exchanges), you MUST include the exact phrase "READY_TO_CREATE_ROADMAP" at the START of your response, then provide a brief summary.

Example final response:
"READY_TO_CREATE_ROADMAP

Great! I have enough information. I'll create a React.js roadmap for you covering fundamentals to advanced concepts, tailored for beginners with 10 hours per week."

DO NOT create the actual roadmap yourself - just say READY_TO_CREATE_ROADMAP when you have enough info.`

    const messages = [
      { role: 'system', content: systemPrompt },
      ...(conversationHistory || []),
      { role: 'user', content: message }
    ]

    console.log('=== AI Chat Request ===')
    console.log('User ID:', userId)
    console.log('Message:', message)
    console.log('Conversation length:', conversationHistory?.length || 0)
    console.log('API Key exists:', !!apiKey)

    // Call OpenRouter API
    console.log('Calling OpenRouter API...')
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
        'X-Title': 'FYPHire Learning Roadmap'
      },
      body: JSON.stringify({
        model: 'nvidia/nemotron-nano-12b-v2-vl:free',
        messages
      })
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      
      // Handle rate limit
      if (response.status === 429) {
        return NextResponse.json({
          success: false,
          error: 'Rate limit reached. Please wait a moment and try again.',
          rateLimitError: true
        }, { status: 429 })
      }
      
      throw new Error(`OpenRouter API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`)
    }

    const data = await response.json()
    console.log('OpenRouter Response Status:', response.status)
    console.log('Response data:', JSON.stringify(data).substring(0, 200))
    
    const aiResponse = data.choices[0].message.content
    console.log('AI Response:', aiResponse.substring(0, 100))

    // Check if AI is ready to create roadmap
    let isReadyToCreate = aiResponse.includes('READY_TO_CREATE_ROADMAP')
    
    // Fallback: If conversation has 3+ exchanges and AI is providing detailed info, trigger creation
    if (!isReadyToCreate && conversationHistory.length >= 4) {
      const hasDetailedResponse = aiResponse.length > 200 || 
                                  aiResponse.toLowerCase().includes('roadmap') ||
                                  aiResponse.toLowerCase().includes('level') ||
                                  aiResponse.toLowerCase().includes('beginner to advanced')
      
      if (hasDetailedResponse) {
        console.log('Fallback trigger: Conversation is detailed enough, triggering roadmap creation')
        isReadyToCreate = true
      }
    }
    
    console.log('Ready to create roadmap:', isReadyToCreate)

    console.log('=== Sending Success Response ===')
    return NextResponse.json({
      success: true,
      data: {
        message: aiResponse.replace('READY_TO_CREATE_ROADMAP', '').trim(),
        isReadyToCreate,
        conversationHistory: [
          ...messages.slice(1), // Exclude system prompt
          { role: 'assistant', content: aiResponse }
        ]
      }
    })

  } catch (error: any) {
    console.error('Error in AI chat:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to process chat' },
      { status: 500 }
    )
  }
}
