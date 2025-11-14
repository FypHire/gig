import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/models/User'

export const dynamic = 'force-dynamic'

// POST /api/resume/generate-portfolio - Generate portfolio sections from resume
export async function POST(request: NextRequest) {
  try {
    console.log('🎨 Portfolio generation API called')
    await connectDB()

    const { userId, resumeText, resumeUrl } = await request.json()

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    if (!resumeText && !resumeUrl) {
      return NextResponse.json(
        { error: 'Resume text or URL is required' },
        { status: 400 }
      )
    }

    // Extract text from PDF if URL is provided
    let textToAnalyze = resumeText
    if (!textToAnalyze && resumeUrl) {
      console.log('📄 Extracting text from PDF...')
      textToAnalyze = await extractTextFromPDF(resumeUrl)
    }

    if (!textToAnalyze || textToAnalyze.trim().length === 0) {
      throw new Error('No text extracted from resume')
    }

    // Generate portfolio data with AI
    console.log('🤖 Generating portfolio with AI...')
    const portfolio = await generatePortfolioWithAI(textToAnalyze)
    console.log('✅ Portfolio generated:', portfolio)

    // Update user profile with generated portfolio
    const user = await User.findByIdAndUpdate(
      userId,
      {
        $set: {
          projects: portfolio.projects,
          experience: portfolio.experience,
          education: portfolio.education,
          skills: portfolio.skills,
          bio: portfolio.bio || undefined
        }
      },
      { new: true }
    )

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Portfolio generated successfully',
      portfolio: {
        projects: portfolio.projects,
        experience: portfolio.experience,
        education: portfolio.education,
        skills: portfolio.skills,
        bio: portfolio.bio
      }
    })

  } catch (error) {
    console.error('❌ Error generating portfolio:', error)
    return NextResponse.json(
      {
        error: 'Failed to generate portfolio',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

// Extract text from PDF
async function extractTextFromPDF(pdfUrl: string): Promise<string> {
  const pdfParse = require('pdf-parse')

  if (pdfUrl.startsWith('data:application/pdf')) {
    const base64Data = pdfUrl.split(',')[1]
    if (!base64Data) {
      throw new Error('Invalid data URL format')
    }
    const buffer = Buffer.from(base64Data, 'base64')
    const data = await pdfParse(buffer)
    return data.text || ''
  }

  const response = await fetch(pdfUrl)
  const arrayBuffer = await response.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)
  const data = await pdfParse(buffer)
  return data.text || ''
}

// Generate portfolio with AI
async function generatePortfolioWithAI(resumeText: string) {
  const openrouterKey = process.env.OPENROUTER_API_KEY

  if (!openrouterKey) {
    console.log('No OpenRouter API key, using fallback')
    return generatePortfolioBasic(resumeText)
  }

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${openrouterKey}`,
        'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
        'X-Title': 'FypHire Portfolio Generator'
      },
      body: JSON.stringify({
        model: 'nvidia/nemotron-nano-12b-v2-vl:free',
        messages: [
          {
            role: 'system',
            content: `You are an expert resume parser. Extract structured portfolio data from the resume.

Return ONLY valid JSON in this exact format:
{
  "bio": "A compelling 2-3 sentence professional bio",
  "skills": ["skill1", "skill2", ...],
  "projects": [
    {
      "name": "Project Name",
      "description": "Brief description",
      "skills": ["tech1", "tech2"],
      "url": "URL if mentioned, otherwise empty string",
      "startMonth": "Month name",
      "startYear": "YYYY",
      "endMonth": "Month name",
      "endYear": "YYYY",
      "isCurrentlyWorking": false
    }
  ],
  "experience": [
    {
      "title": "Job Title",
      "company": "Company Name",
      "employmentType": "Full-time/Part-time/Contract/Internship",
      "description": "Key responsibilities and achievements",
      "startMonth": "Month name",
      "startYear": "YYYY",
      "endMonth": "Month name",
      "endYear": "YYYY",
      "isCurrentlyWorking": false,
      "location": "City, Country",
      "locationType": "On-site/Remote/Hybrid",
      "skills": ["skill1", "skill2"]
    }
  ],
  "education": [
    {
      "school": "University/School Name",
      "degree": "Degree Name",
      "fieldOfStudy": "Field of Study",
      "startMonth": "Month name",
      "startYear": "YYYY",
      "endMonth": "Month name",
      "endYear": "YYYY",
      "grade": "GPA or grade if mentioned"
    }
  ]
}

Extract ALL projects, work experience, and education mentioned. Be thorough and accurate.`
          },
          {
            role: 'user',
            content: `Parse this resume and extract portfolio data:\n\n${resumeText}`
          }
        ],
        temperature: 0.2,
        max_tokens: 3000
      })
    })

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`)
    }

    const data = await response.json()
    const content = data.choices[0].message.content

    // Parse JSON response
    let jsonContent = content.trim()
    if (jsonContent.startsWith('```json')) {
      jsonContent = jsonContent.replace(/```json\n?/g, '').replace(/```\n?/g, '')
    } else if (jsonContent.startsWith('```')) {
      jsonContent = jsonContent.replace(/```\n?/g, '')
    }

    const portfolio = JSON.parse(jsonContent)
    return portfolio

  } catch (error) {
    console.error('❌ AI portfolio generation failed:', error)
    console.log('⚠️ Falling back to basic extraction')
    return generatePortfolioBasic(resumeText)
  }
}

// Fallback: Basic portfolio extraction
function generatePortfolioBasic(text: string): any {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0)
  
  return {
    bio: 'Professional with experience in software development and technology.',
    skills: extractSkillsBasic(text),
    projects: extractProjectsBasic(lines),
    experience: extractExperienceBasic(lines),
    education: extractEducationBasic(lines)
  }
}

function extractSkillsBasic(text: string): string[] {
  const lowerText = text.toLowerCase()
  const commonSkills = [
    'javascript', 'typescript', 'python', 'java', 'react', 'node.js',
    'angular', 'vue', 'sql', 'mongodb', 'aws', 'docker', 'kubernetes',
    'git', 'agile', 'html', 'css', 'rest api', 'graphql'
  ]
  return commonSkills.filter(skill => lowerText.includes(skill))
}

function extractProjectsBasic(lines: string[]): any[] {
  const projects: any[] = []
  const projectKeywords = ['project', 'built', 'developed', 'created']
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].toLowerCase()
    if (projectKeywords.some(kw => line.includes(kw))) {
      projects.push({
        name: lines[i].substring(0, 50),
        description: lines[i + 1] || 'Project details',
        skills: [],
        url: '',
        startMonth: '',
        startYear: '',
        endMonth: '',
        endYear: '',
        isCurrentlyWorking: false
      })
    }
  }
  
  return projects.slice(0, 5)
}

function extractExperienceBasic(lines: string[]): any[] {
  const experience: any[] = []
  const jobKeywords = ['engineer', 'developer', 'manager', 'analyst', 'designer']
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].toLowerCase()
    if (jobKeywords.some(kw => line.includes(kw))) {
      experience.push({
        title: lines[i],
        company: 'Company Name',
        employmentType: 'Full-time',
        description: lines[i + 1] || 'Job responsibilities',
        startMonth: '',
        startYear: '',
        endMonth: '',
        endYear: '',
        isCurrentlyWorking: true,
        location: '',
        locationType: '',
        skills: []
      })
    }
  }
  
  return experience.slice(0, 5)
}

function extractEducationBasic(lines: string[]): any[] {
  const education: any[] = []
  const eduKeywords = ['university', 'college', 'bachelor', 'master', 'phd', 'degree']
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].toLowerCase()
    if (eduKeywords.some(kw => line.includes(kw))) {
      education.push({
        school: lines[i],
        degree: 'Degree',
        fieldOfStudy: 'Field of Study',
        startMonth: '',
        startYear: '',
        endMonth: '',
        endYear: '',
        grade: ''
      })
    }
  }
  
  return education.slice(0, 3)
}
