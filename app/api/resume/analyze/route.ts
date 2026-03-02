import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/models/User'

export const dynamic = 'force-dynamic'

// POST /api/resume/analyze - Analyze resume and generate AI summary
export async function POST(request: NextRequest) {
  try {
    console.log('📥 Resume analysis API called')
    await connectDB()
    console.log('✅ Database connected')

    const { userId, resumeText, resumeUrl } = await request.json()
    console.log('📋 Request data:', { userId, hasResumeText: !!resumeText, hasResumeUrl: !!resumeUrl })

    if (!userId) {
      console.error('❌ No user ID provided')
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    if (!resumeText && !resumeUrl) {
      console.error('❌ No resume text or URL provided')
      return NextResponse.json(
        { error: 'Resume text or URL is required' },
        { status: 400 }
      )
    }

    // Extract text from PDF if URL is provided
    let textToAnalyze = resumeText
    if (!textToAnalyze && resumeUrl) {
      try {
        console.log('📄 Extracting text from PDF...')
        console.log('📋 Resume URL type:', resumeUrl.startsWith('data:') ? 'Data URL' : 'Remote URL')
        console.log('📋 Resume URL length:', resumeUrl.length)

        textToAnalyze = await extractTextFromPDF(resumeUrl)

        console.log('✅ Text extracted successfully!')
        console.log('📏 Extracted text length:', textToAnalyze.length)
        console.log('📝 First 500 characters:', textToAnalyze.substring(0, 500))
        console.log('📝 Last 200 characters:', textToAnalyze.substring(Math.max(0, textToAnalyze.length - 200)))
      } catch (pdfError) {
        console.error('❌ PDF extraction failed:', pdfError)
        throw new Error(`PDF extraction failed: ${pdfError instanceof Error ? pdfError.message : 'Unknown error'}`)
      }
    }

    if (!textToAnalyze || textToAnalyze.trim().length === 0) {
      throw new Error('No text extracted from resume')
    }

    // Check if we're using fallback text
    if (textToAnalyze.includes('PDF text extraction failed') || textToAnalyze.includes('Resume uploaded but')) {
      console.warn('⚠️ Using fallback text - PDF extraction may have failed')
    }

    // Generate AI summary and tags
    console.log('🤖 Analyzing with AI...')
    console.log(' TFull text length being analyzed:', textToAnalyze.length, 'characters')
    console.log('📝 Preview (first 300 chars):', textToAnalyze.substring(0, 300))
    console.log('📝 Preview (last 200 chars):', textToAnalyze.substring(Math.max(0, textToAnalyze.length - 200)))

    // Get the analysis result
    const analysis = await analyzeResumeWithAI(textToAnalyze)
    console.log('✅ AI analysis complete:', analysis)

    // Update user profile with AI-generated data (if valid user ID)
    let user = null
    try {
      console.log('💾 Updating user profile...')
      user = await User.findByIdAndUpdate(
        userId,
        {
          $set: {
            aiSummary: analysis.summary,
            aiTags: analysis.tags,
            aiSkills: analysis.skills,
            aiExperience: analysis.experience,
            aiEducation: analysis.education,
            lastResumeAnalysis: new Date()
          }
        },
        { new: true }
      )

      if (user) {
        console.log('✅ User profile updated successfully')
      } else {
        console.warn('⚠️ User not found, but returning analysis anyway')
      }
    } catch (dbError) {
      console.warn('⚠️ Database update failed (might be test user):', dbError instanceof Error ? dbError.message : 'Unknown error')
      // Continue anyway - return the analysis even if DB update fails
    }

    return NextResponse.json({
      success: true,
      message: 'Resume analyzed successfully',
      analysis: {
        summary: analysis.summary,
        tags: analysis.tags,
        skills: analysis.skills,
        experience: analysis.experience,
        education: analysis.education
      }
    })

  } catch (error) {
    console.error('❌ Error analyzing resume:', error)
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace')
    return NextResponse.json(
      {
        error: 'Failed to analyze resume',
        details: error instanceof Error ? error.message : 'Unknown error',
        stack: process.env.NODE_ENV === 'development' ? (error instanceof Error ? error.stack : '') : undefined
      },
      { status: 500 }
    )
  }
}

// Extract text from PDF using pdf-parse library
async function extractTextFromPDF(pdfUrl: string): Promise<string> {
  try {
    console.log('📄 Attempting to parse PDF...')

    // IMPORTANT: do NOT import `pdf-parse` package root.
    // `pdf-parse/index.js` contains top-level debug code that reads `./test/data/05-versions-space.pdf`
    // when `module.parent` is falsy (can happen under Next.js bundling), causing ENOENT 500s.
    // Import the library entrypoint directly.
    const pdfParseModule: any = await import('pdf-parse/lib/pdf-parse.js')
    const pdfParse = pdfParseModule?.default || pdfParseModule

    // If it's a data URL, extract the base64 content
    if (pdfUrl.startsWith('data:application/pdf')) {
      console.log('📄 Parsing PDF from data URL...')
      const base64Data = pdfUrl.split(',')[1]

      if (!base64Data) {
        throw new Error('Invalid data URL format - no base64 data found')
      }

      const buffer = Buffer.from(base64Data, 'base64')
      if (!buffer || buffer.length === 0) {
        throw new Error('Uploaded PDF is empty')
      }
      console.log('📦 Buffer created, size:', buffer.length, 'bytes')

      // Call pdf-parse directly with the buffer
      // pdf-parse(buffer) returns a promise
      const data = await pdfParse(buffer)

      console.log('✅ PDF parsed successfully!')
      console.log('📊 Number of pages:', data.numpages)
      console.log('📏 Text length:', data.text.length)
      console.log('📝 First 300 chars:', data.text.substring(0, 300))

      if (!data.text || data.text.trim().length === 0) {
        console.warn('⚠️ PDF appears to be empty or image-based')
        return 'Resume uploaded but text extraction failed. Please generate a generic professional profile.'
      }

      return data.text
    }

    // If it's a URL, fetch and parse
    console.log('📄 Fetching PDF from URL...')
    const response = await fetch(pdfUrl)
    if (!response.ok) {
      throw new Error(`Failed to fetch PDF: ${response.status} ${response.statusText}`)
    }
    const arrayBuffer = await response.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    if (!buffer || buffer.length === 0) {
      throw new Error('Fetched PDF is empty')
    }
    console.log('📦 Buffer size:', buffer.length, 'bytes')

    const data = await pdfParse(buffer)
    console.log('✅ PDF parsed, text length:', data.text.length)

    if (!data.text || data.text.trim().length === 0) {
      console.warn('⚠️ PDF appears to be empty or image-based')
      return 'Resume uploaded but text extraction failed. Please generate a generic professional profile.'
    }

    return data.text
  } catch (error) {
    console.error('❌ Error extracting PDF text:', error)
    console.error('Error type:', error instanceof Error ? error.constructor.name : typeof error)
    console.error('Error message:', error instanceof Error ? error.message : String(error))
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack')

    // Log the full error object
    console.error('Full error object:', JSON.stringify(error, Object.getOwnPropertyNames(error)))

    // DON'T use fallback - throw the error so we can see what's wrong
    throw new Error(`PDF extraction failed: ${error instanceof Error ? error.message : String(error)}`)
  }
}

// Analyze resume with AI using OpenRouter (Free models available)
async function analyzeResumeWithAI(resumeText: string) {
  try {
    const openrouterKey = process.env.OPENROUTER_API_KEY

    if (openrouterKey) {
      // OpenRouter supports many free models
      // Free models: google/gemini-flash-1.5, meta-llama/llama-3.2-3b-instruct:free, etc.
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${openrouterKey}`,
          'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
          'X-Title': 'FypHire Resume Analyzer'
        },
        body: JSON.stringify({
          // Free models on OpenRouter:
          // - google/gemini-flash-1.5 (Fast, free)
          // - meta-llama/llama-3.2-3b-instruct:free
          // - mistralai/mistral-7b-instruct:free
          // - qwen/qwen-2-7b-instruct:free
          model: 'meta-llama/llama-3.3-70b-instruct:free', // Fast and free!
          messages: [
            {
              role: 'system',
              content: `You are an expert resume analyzer. Analyze the resume comprehensively.

EXTRACT:
1. Professional summary: Write a compelling 2-3 sentence bio highlighting key strengths and experience
2. Skills: List ALL technical and professional skills mentioned (max 20, prioritize most relevant)
3. Experience level: Assess as "entry" (0-2 years), "mid" (2-5 years), "senior" (5-10 years), or "expert" (10+ years)
4. Education: Extract ALL degrees/certifications as readable strings (e.g., "Bachelor of Science in Computer Science, MIT (2020)", "Master of Business Administration, Stanford (2022)")
5. Tags: Generate relevant keywords for job matching (technologies, roles, industries)

Return ONLY valid JSON in this exact format:
{
  "summary": "Professional [title] with [X] years of experience in [domains]. Skilled in [key skills]. [Notable achievement or focus area].",
  "skills": ["skill1", "skill2", ...],
  "experience": "entry|mid|senior|expert",
  "education": ["Degree, School (Year)", "Certification, Platform (Year)", ...],
  "tags": ["tag1", "tag2", ...]
}

Be thorough - extract EVERY educational qualification and skill mentioned.`
            },
            {
              role: 'user',
              content: `Analyze this resume:\n\n${resumeText}`
            }
          ],
          temperature: 0.1,
          max_tokens: 2000
        })
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        console.error('❌ OpenRouter API error:', response.status, errorData)
        throw new Error(`OpenRouter API request failed: ${response.status} - ${JSON.stringify(errorData)}`)
      }

      const data = await response.json()
      console.log('📊 OpenRouter response:', data)

      if (!data.choices || !data.choices[0] || !data.choices[0].message) {
        console.error('❌ Invalid response structure:', data)
        throw new Error('Invalid response from OpenRouter API')
      }

      const content = data.choices[0].message.content
      console.log('📝 AI response content:', content.substring(0, 200))

      // Parse JSON response (handle markdown code blocks if present)
      let jsonContent = content.trim()
      if (jsonContent.startsWith('```json')) {
        jsonContent = jsonContent.replace(/```json\n?/g, '').replace(/```\n?/g, '')
      } else if (jsonContent.startsWith('```')) {
        jsonContent = jsonContent.replace(/```\n?/g, '')
      }

      try {
        const analysis = JSON.parse(jsonContent)
        console.log('✅ Parsed analysis:', analysis)
        console.log('📊 Analysis contents:')
        console.log('  - Summary:', analysis.summary ? '✓' : '✗')
        console.log('  - Skills:', analysis.skills?.length || 0)
        console.log('  - Experience level:', analysis.experience || 'N/A')
        console.log('  - Education entries:', analysis.education?.length || 0)
        if (analysis.education && analysis.education.length > 0) {
          console.log('  - Education details:', JSON.stringify(analysis.education, null, 2))
        }
        console.log('  - Tags:', analysis.tags?.length || 0)
        return analysis
      } catch (parseError) {
        console.error('❌ JSON parse error:', parseError)
        console.error('Content that failed to parse:', jsonContent)
        throw new Error('Failed to parse AI response as JSON')
      }
    }

    // Fallback: Basic keyword extraction if no AI API
    console.log('No OpenRouter API key found, using fallback extraction')
    return extractKeywordsBasic(resumeText)

  } catch (error) {
    console.error('❌ Error in AI analysis:', error)
    console.error('Error details:', error instanceof Error ? error.message : 'Unknown error')
    console.log('⚠️ Falling back to basic keyword extraction')
    // Fallback to basic extraction
    return extractKeywordsBasic(resumeText)
  }
}

// Fallback: Basic keyword extraction without AI
function extractKeywordsBasic(text: string) {
  const lowerText = text.toLowerCase()

  // Common tech skills
  const techSkills = [
    'javascript', 'typescript', 'python', 'java', 'react', 'node.js',
    'angular', 'vue', 'sql', 'mongodb', 'aws', 'docker', 'kubernetes',
    'git', 'agile', 'scrum', 'rest api', 'graphql', 'html', 'css'
  ]

  const foundSkills = techSkills.filter(skill =>
    lowerText.includes(skill.toLowerCase())
  )

  // Extract experience level
  let experience = 'mid'
  if (lowerText.includes('senior') || lowerText.includes('lead') || lowerText.includes('principal')) {
    experience = 'senior'
  } else if (lowerText.includes('junior') || lowerText.includes('entry') || lowerText.includes('intern')) {
    experience = 'entry'
  } else if (lowerText.includes('expert') || lowerText.includes('director') || lowerText.includes('vp') || lowerText.includes('chief')) {
    experience = 'expert'
  }

  // Extract education with better formatting
  const lines = text.split('\n')
  const education: string[] = []
  const eduKeywords = ['bachelor', 'master', 'phd', 'b.tech', 'm.tech', 'mba', 'b.sc', 'm.sc', 'doctorate', 'diploma']
  const schoolKeywords = ['university', 'college', 'institute', 'school']
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].toLowerCase()
    
    // Check if line contains education degree keywords
    if (eduKeywords.some(kw => line.includes(kw))) {
      const degreeMatch = eduKeywords.find(kw => line.includes(kw))
      let degreeName = degreeMatch ? degreeMatch.toUpperCase() : 'Degree'
      
      // Format common degrees
      if (degreeMatch === 'bachelor') degreeName = "Bachelor's"
      if (degreeMatch === 'master') degreeName = "Master's"
      if (degreeMatch === 'phd') degreeName = 'PhD'
      if (degreeMatch === 'b.tech') degreeName = 'B.Tech'
      if (degreeMatch === 'm.tech') degreeName = 'M.Tech'
      if (degreeMatch === 'mba') degreeName = 'MBA'
      
      // Try to find school name in surrounding lines
      let school = 'University'
      for (let j = Math.max(0, i - 2); j <= Math.min(lines.length - 1, i + 2); j++) {
        if (schoolKeywords.some(kw => lines[j].toLowerCase().includes(kw))) {
          school = lines[j].trim().substring(0, 50)
          break
        }
      }
      
      // Extract year
      const yearMatch = (lines[i] + ' ' + (i + 1 < lines.length ? lines[i + 1] : '')).match(/\b(19|20)\d{2}\b/)
      const year = yearMatch ? yearMatch[0] : ''
      
      const eduEntry = year ? `${degreeName}, ${school} (${year})` : `${degreeName}, ${school}`
      education.push(eduEntry)
    }
  }

  return {
    summary: 'Professional with experience in software development and technology.',
    skills: foundSkills.slice(0, 15),
    experience,
    education: education.length > 0 ? education : ['Education information not found'],
    tags: [...foundSkills.slice(0, 8), experience]
  }
}
