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
    const message = error instanceof Error ? error.message : 'Unknown error'
    console.error('❌ Error generating portfolio:', error)

    // Treat resume/PDF/extraction problems as user-actionable (no scary 500 UX).
    const lower = message.toLowerCase()
    const isResumeInputIssue =
      lower.includes('pdf') ||
      lower.includes('resume') ||
      lower.includes('extract') ||
      lower.includes('no text extracted')

    return NextResponse.json(
      {
        error: 'Failed to generate portfolio',
        details: message
      },
      { status: isResumeInputIssue ? 422 : 500 }
    )
  }
}

// Extract text from PDF
async function extractTextFromPDF(pdfUrl: string): Promise<string> {
  // IMPORTANT: do NOT import `pdf-parse` package root.
  // `pdf-parse/index.js` has top-level "debug" code that reads `./test/data/05-versions-space.pdf`
  // when `module.parent` is falsy (can happen under Next.js bundling), causing ENOENT 500s.
  // Import the library entrypoint directly.
  const pdfParseModule: any = await import('pdf-parse/lib/pdf-parse.js')
  const pdfParse = pdfParseModule?.default || pdfParseModule

  if (pdfUrl.startsWith('data:application/pdf')) {
    const base64Data = pdfUrl.split(',')[1]
    if (!base64Data) {
      throw new Error('Invalid data URL format')
    }
    const buffer = Buffer.from(base64Data, 'base64')
    if (!buffer || buffer.length === 0) {
      throw new Error('Uploaded PDF is empty')
    }
    const data = await pdfParse(buffer)
    return data.text || ''
  }

  const response = await fetch(pdfUrl)
  if (!response.ok) {
    throw new Error(`Failed to fetch PDF: ${response.status} ${response.statusText}`)
  }
  const arrayBuffer = await response.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)
  if (!buffer || buffer.length === 0) {
    throw new Error('Fetched PDF is empty')
  }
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
        model: 'arcee-ai/trinity-large-preview:free',
        messages: [
          {
            role: 'system',
            content: `You are an expert resume parser. Extract ALL information from the resume with perfect accuracy.

CRITICAL EXTRACTION RULES:

1. **EDUCATION** (HIGHEST PRIORITY - Extract EVERY educational qualification):
   - Look for: degrees, universities, colleges, schools, certifications, courses
   - Common indicators: Bachelor, Master, PhD, B.Tech, M.Tech, MBA, B.Sc, M.Sc, Associate, Diploma, Certificate
   - Extract: school name, degree name, field of study, dates, GPA/grades
   - If dates are partial (only year), use empty string for month
   - If degree is ongoing, use empty endMonth/endYear
   - Include ALL education entries found, don't skip any

2. **EXPERIENCE** (Professional work history ONLY):
   - Must have: Company name + Job title
   - Includes: Full-time jobs, part-time jobs, internships, co-op positions, freelance contracts
   - Extract: job title, company, employment type, dates, location, description (achievements & responsibilities)
   - For current positions: isCurrentlyWorking = true, leave endMonth/endYear empty
   - Write descriptions as bullet points separated by newlines

3. **PROJECTS** (Personal/Academic work, NOT employment):
   - Indicators: "Personal Project", "Academic Project", "Hackathon", "Open Source", "Side Project"
   - Does NOT have a company/employer - it's independent work
   - If it was built AT a job, it goes in Experience description, NOT here
   - Extract: project name, description, technologies used, URL (if mentioned), dates

4. **DATE HANDLING**:
   - If full date: use month name ("January", "February", etc.) and 4-digit year ("2024")
   - If only year: leave month empty (""), use year ("2024")
   - If ongoing/present: isCurrentlyWorking = true, endMonth = "", endYear = ""
   - If no dates found: use empty strings for all date fields

Return ONLY valid JSON in this exact format:
{
  "bio": "A compelling 2-3 sentence professional bio",
  "skills": ["skill1", "skill2", ...],
  "projects": [
    {
      "name": "Project Name",
      "description": "Brief description of what the project does and your role",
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
      "description": "Key responsibilities and achievements (2-3 bullet points as a single string)",
      "startMonth": "Month name",
      "startYear": "YYYY",
      "endMonth": "Month name or empty if current",
      "endYear": "YYYY or empty if current",
      "isCurrentlyWorking": false,
      "location": "City, Country",
      "locationType": "On-site/Remote/Hybrid",
      "skills": ["skill1", "skill2"]
    }
  ],
  "education": [
    {
      "school": "University/School Name",
      "degree": "Degree Name (e.g., Bachelor of Science, Master of Engineering, PhD)",
      "fieldOfStudy": "Field of Study (e.g., Computer Science, Business Administration)",
      "startMonth": "Month name (or empty string if not mentioned)",
      "startYear": "YYYY (or empty string if not mentioned)",
      "endMonth": "Month name (or empty string if ongoing or not mentioned)",
      "endYear": "YYYY (or empty string if ongoing or not mentioned)",
      "grade": "GPA or grade (or empty string if not mentioned)"
    }
  ]
}

EXAMPLES:

Education entry with full details:
{
  "school": "Massachusetts Institute of Technology",
  "degree": "Bachelor of Science",
  "fieldOfStudy": "Computer Science",
  "startMonth": "September",
  "startYear": "2016",
  "endMonth": "May",
  "endYear": "2020",
  "grade": "3.8 GPA"
}

Education entry with only years:
{
  "school": "Stanford University",
  "degree": "Master of Business Administration",
  "fieldOfStudy": "Business Administration",
  "startMonth": "",
  "startYear": "2020",
  "endMonth": "",
  "endYear": "2022",
  "grade": ""
}

Experience entry:
{
  "title": "Senior Software Engineer",
  "company": "Google LLC",
  "employmentType": "Full-time",
  "description": "• Led development of cloud infrastructure serving 10M+ users\n• Improved system performance by 40% through optimization\n• Mentored team of 5 junior engineers",
  "startMonth": "June",
  "startYear": "2020",
  "endMonth": "",
  "endYear": "",
  "isCurrentlyWorking": true,
  "location": "Mountain View, CA",
  "locationType": "Hybrid",
  "skills": ["Python", "Kubernetes", "GCP"]
}

Project entry (personal/academic):
{
  "name": "AI-Powered Task Manager",
  "description": "Built a personal productivity app using React and OpenAI API to automatically categorize and prioritize tasks",
  "skills": ["React", "Node.js", "OpenAI API"],
  "url": "https://github.com/user/task-manager",
  "startMonth": "January",
  "startYear": "2023",
  "endMonth": "March",
  "endYear": "2023",
  "isCurrentlyWorking": false
}

EXTRACT EVERY SINGLE EDUCATION ENTRY. Be thorough and accurate. Classify items correctly.`
          },
          {
            role: 'user',
            content: `Parse this resume and extract portfolio data:\n\n${resumeText}`
          }
        ],
        temperature: 0.1,
        max_tokens: 4000
      })
    })

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`)
    }

    const data = await response.json()
    const content = data.choices[0].message.content

    console.log('📝 Raw AI response:', content.substring(0, 500))

    // Parse JSON response
    let jsonContent = content.trim()
    if (jsonContent.startsWith('```json')) {
      jsonContent = jsonContent.replace(/```json\n?/g, '').replace(/```\n?/g, '')
    } else if (jsonContent.startsWith('```')) {
      jsonContent = jsonContent.replace(/```\n?/g, '')
    }

    // Clean up any remaining markdown or extra text
    jsonContent = jsonContent.trim()

    // Try to find JSON object if there's extra text
    const jsonStartIndex = jsonContent.indexOf('{')
    const jsonEndIndex = jsonContent.lastIndexOf('}')
    if (jsonStartIndex !== -1 && jsonEndIndex !== -1 && jsonStartIndex < jsonEndIndex) {
      jsonContent = jsonContent.substring(jsonStartIndex, jsonEndIndex + 1)
    }

    // Sanitize control characters WITHIN string values only
    let portfolio
    try {
      // First attempt: direct parse
      portfolio = JSON.parse(jsonContent)
    } catch (firstError) {
      console.log('⚠️ First parse failed, attempting to fix control characters...')
      console.log('Error:', firstError)
      console.log('Problematic JSON (first 2000 chars):', jsonContent.substring(0, 2000))
      
      // Second attempt: Use a more robust string sanitization
      try {
        // This approach processes the JSON string character by character
        // and only escapes control characters that appear within quoted strings
        let inString = false
        let escaped = false
        let result = ''
        
        for (let i = 0; i < jsonContent.length; i++) {
          const char = jsonContent[i]
          const code = char.charCodeAt(0)
          
          // Track if we're inside a string literal
          if (char === '"' && !escaped) {
            inString = !inString
            result += char
            continue
          }
          
          // Track escape sequences
          if (char === '\\' && !escaped) {
            escaped = true
            result += char
            continue
          }
          
          if (escaped) {
            escaped = false
            result += char
            continue
          }
          
          // If we're inside a string and encounter a control character, escape it
          if (inString && code >= 0 && code <= 31) {
            switch (code) {
              case 8: result += '\\b'; break
              case 9: result += '\\t'; break
              case 10: result += '\\n'; break
              case 12: result += '\\f'; break
              case 13: result += '\\r'; break
              default: result += '\\u' + ('0000' + code.toString(16)).slice(-4); break
            }
          } else {
            result += char
          }
        }
        
        portfolio = JSON.parse(result)
        console.log('✅ Successfully parsed after fixing control characters')
      } catch (secondError) {
        console.error('❌ Failed to parse even after fixing control characters:')
        console.error('Second error:', secondError)
        
        // Try one more time by simply removing all control characters
        try {
          const cleaned = jsonContent.replace(/[\u0000-\u001F]/g, ' ')
          portfolio = JSON.parse(cleaned)
          console.log('✅ Successfully parsed after removing control characters')
        } catch (thirdError) {
          console.error('❌ All parsing attempts failed')
          console.error('Original error:', firstError)
          console.error('Full AI response (first 2000 chars):', content.substring(0, 2000))
          throw new Error(`Failed to parse AI response: ${firstError instanceof Error ? firstError.message : 'Unknown error'}. Please try again.`)
        }
      }
    }
    
    // Log what was extracted
    console.log('📊 Portfolio extracted:')
    console.log('  - Bio:', portfolio.bio ? '✓' : '✗')
    console.log('  - Skills:', portfolio.skills?.length || 0)
    console.log('  - Projects:', portfolio.projects?.length || 0)
    console.log('  - Experience:', portfolio.experience?.length || 0)
    console.log('  - Education:', portfolio.education?.length || 0)
    if (portfolio.education && portfolio.education.length > 0) {
      console.log('  - Education entries:', JSON.stringify(portfolio.education, null, 2))
    }
    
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
  const projectKeywords = ['project', 'built', 'developed', 'created', 'designed', 'implemented', 'hackathon', 'github', 'open source', 'personal']

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].toLowerCase()
    const nextLine = i + 1 < lines.length ? lines[i + 1] : ''
    
    if (projectKeywords.some(kw => line.includes(kw))) {
      // Extract URL if present
      const urlMatch = (lines[i] + ' ' + nextLine).match(/https?:\/\/[^\s]+/i)
      const url = urlMatch ? urlMatch[0] : ''

      // Extract year
      const yearMatch = (lines[i] + ' ' + nextLine).match(/\b(19|20)\d{2}\b/g)
      const year = yearMatch && yearMatch.length > 0 ? yearMatch[0] : ''

      // Extract skills/technologies (common tech keywords)
      const techKeywords = ['react', 'node', 'python', 'java', 'javascript', 'typescript', 'angular', 'vue', 'mongodb', 'sql', 'aws', 'docker', 'kubernetes']
      const foundTechs = techKeywords.filter(tech => (line + ' ' + nextLine.toLowerCase()).includes(tech))

      projects.push({
        name: lines[i].substring(0, 80),
        description: nextLine.substring(0, 200) || 'Project description',
        skills: foundTechs.map(t => t.charAt(0).toUpperCase() + t.slice(1)),
        url: url,
        startMonth: '',
        startYear: year,
        endMonth: '',
        endYear: year,
        isCurrentlyWorking: false
      })
    }
  }

  return projects.slice(0, 5)
}

function extractExperienceBasic(lines: string[]): any[] {
  const experience: any[] = []
  const jobKeywords = ['engineer', 'developer', 'manager', 'analyst', 'designer', 'intern', 'consultant', 'specialist', 'coordinator', 'lead', 'director', 'officer']
  const companyIndicators = ['inc', 'llc', 'ltd', 'corporation', 'corp', 'company', 'co.', 'technologies', 'tech', 'systems', 'solutions']

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].toLowerCase()
    const nextLine = i + 1 < lines.length ? lines[i + 1] : ''
    const nextNextLine = i + 2 < lines.length ? lines[i + 2] : ''
    
    // Check if line contains job title keywords
    if (jobKeywords.some(kw => line.includes(kw))) {
      // Try to find company name in next lines
      let company = 'Company Name'
      if (companyIndicators.some(ind => nextLine.toLowerCase().includes(ind))) {
        company = nextLine.substring(0, 100)
      }

      // Try to extract years
      const yearMatch = (lines[i] + ' ' + nextLine + ' ' + nextNextLine).match(/\b(19|20)\d{2}\b/g)
      const startYear = yearMatch && yearMatch.length > 0 ? yearMatch[0] : ''
      const endYear = yearMatch && yearMatch.length > 1 ? yearMatch[1] : ''
      
      // Determine employment type
      let employmentType = 'Full-time'
      if (line.includes('intern')) {
        employmentType = 'Internship'
      } else if (line.includes('part-time') || line.includes('part time')) {
        employmentType = 'Part-time'
      } else if (line.includes('contract') || line.includes('freelance')) {
        employmentType = 'Contract'
      }

      // Build description from next 2-3 lines
      let description = 'Key responsibilities and achievements'
      if (i + 2 < lines.length) {
        const descLines = [nextNextLine, i + 3 < lines.length ? lines[i + 3] : ''].filter(l => l.length > 20)
        if (descLines.length > 0) {
          description = descLines.map(l => '• ' + l).join('\\n')
        }
      }

      experience.push({
        title: lines[i].substring(0, 100),
        company: company,
        employmentType: employmentType,
        description: description,
        startMonth: '',
        startYear: startYear,
        endMonth: '',
        endYear: endYear,
        isCurrentlyWorking: endYear === '' && startYear !== '',
        location: '',
        locationType: '',
        skills: []
      })
    }
  }

  return experience.length > 0 ? experience.slice(0, 5) : []
}

function extractEducationBasic(lines: string[]): any[] {
  const education: any[] = []
  const eduKeywords = ['university', 'college', 'bachelor', 'master', 'phd', 'degree', 'b.tech', 'm.tech', 'mba', 'b.sc', 'm.sc', 'institute', 'school']

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].toLowerCase()
    const nextLine = i + 1 < lines.length ? lines[i + 1] : ''
    
    // Check if line contains education keywords
    if (eduKeywords.some(kw => line.includes(kw))) {
      // Try to extract year from current or next line
      const yearMatch = (lines[i] + ' ' + nextLine).match(/\b(19|20)\d{2}\b/g)
      const startYear = yearMatch && yearMatch.length > 0 ? yearMatch[0] : ''
      const endYear = yearMatch && yearMatch.length > 1 ? yearMatch[1] : (yearMatch && yearMatch.length === 1 ? yearMatch[0] : '')
      
      // Determine degree type
      let degree = 'Degree'
      if (line.includes('bachelor') || line.includes('b.tech') || line.includes('b.sc') || line.includes('b.e')) {
        degree = 'Bachelor\'s Degree'
      } else if (line.includes('master') || line.includes('m.tech') || line.includes('m.sc') || line.includes('mba')) {
        degree = 'Master\'s Degree'
      } else if (line.includes('phd') || line.includes('doctorate')) {
        degree = 'PhD'
      } else if (line.includes('diploma')) {
        degree = 'Diploma'
      }

      // Extract field of study
      let fieldOfStudy = 'Field of Study'
      const fieldKeywords = ['computer science', 'engineering', 'business', 'science', 'arts', 'technology', 'mathematics', 'physics', 'chemistry', 'biology']
      for (const field of fieldKeywords) {
        if (line.includes(field)) {
          fieldOfStudy = field.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
          break
        }
      }

      education.push({
        school: lines[i].substring(0, 100),
        degree: degree,
        fieldOfStudy: fieldOfStudy,
        startMonth: '',
        startYear: startYear,
        endMonth: '',
        endYear: endYear,
        grade: ''
      })
    }
  }

  // Return all found education entries, or a default one if none found
  return education.length > 0 ? education : [{
    school: 'Educational Institution',
    degree: 'Degree',
    fieldOfStudy: 'Field of Study',
    startMonth: '',
    startYear: '',
    endMonth: '',
    endYear: '',
    grade: ''
  }]
}
