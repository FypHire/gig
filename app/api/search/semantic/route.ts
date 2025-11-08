import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

// POST /api/search/semantic - Convert natural language query to search parameters
export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { query } = body

        if (!query || query.trim().length === 0) {
            return NextResponse.json(
                { error: 'Query is required' },
                { status: 400 }
            )
        }

        const apiKey = process.env.OPENROUTER_API_KEY

        if (!apiKey) {
            return NextResponse.json(
                { error: 'OpenRouter API key not configured' },
                { status: 500 }
            )
        }

        // Use AI to extract search intent and parameters
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
                'X-Title': 'Job Search Semantic Analysis'
            },
            body: JSON.stringify({
                model: 'nvidia/nemotron-nano-12b-v2-vl:free',
                messages: [
                    {
                        role: 'system',
                        content: `You are a job search query analyzer. Extract search parameters from natural language queries.
            
Return a JSON object with these fields:
- keywords: array of relevant job-related keywords (skills, technologies, job titles)
- jobType: one of ["Full-time", "Part-time", "Contract", "Internship", "Remote"] or null
- seniority: one of ["Junior", "Mid", "Senior", "Lead", "Executive"] or null
- location: location preference or null
- salary: salary expectation or null
- recency: one of ["today", "week", "month", "all"] or null
- intent: brief description of what user is looking for

Examples:
Query: "show me latest react developer roles"
Response: {"keywords":["React","Developer","Frontend"],"jobType":"Full-time","seniority":null,"location":null,"salary":null,"recency":"week","intent":"Recent React developer positions"}

Query: "senior backend engineer jobs in London paying over 80k"
Response: {"keywords":["Backend","Engineer","Senior"],"jobType":"Full-time","seniority":"Senior","location":"London","salary":"80000","recency":"all","intent":"Senior backend engineering roles in London with high salary"}

Query: "remote python internships"
Response: {"keywords":["Python","Internship"],"jobType":"Remote","seniority":"Junior","location":"Remote","salary":null,"recency":"month","intent":"Remote Python internship opportunities"}

Only return valid JSON, no other text.`
                    },
                    {
                        role: 'user',
                        content: query
                    }
                ],
                temperature: 0.3,
                max_tokens: 500
            })
        })

        if (!response.ok) {
            const errorText = await response.text()
            console.error('OpenRouter API error:', errorText)
            return NextResponse.json(
                { error: 'Failed to analyze query' },
                { status: 500 }
            )
        }

        const data = await response.json()
        const aiResponse = data.choices[0]?.message?.content

        if (!aiResponse) {
            return NextResponse.json(
                { error: 'No response from AI' },
                { status: 500 }
            )
        }

        // Parse AI response
        let searchParams
        try {
            // Extract JSON from response (in case AI adds extra text)
            const jsonMatch = aiResponse.match(/\{[\s\S]*\}/)
            if (jsonMatch) {
                searchParams = JSON.parse(jsonMatch[0])
            } else {
                searchParams = JSON.parse(aiResponse)
            }
        } catch (error) {
            console.error('Failed to parse AI response:', aiResponse)
            // Fallback to basic keyword extraction
            searchParams = {
                keywords: query.split(' ').filter((w: string) => w.length > 2),
                jobType: null,
                seniority: null,
                location: null,
                salary: null,
                recency: 'all',
                intent: query
            }
        }

        return NextResponse.json({
            success: true,
            originalQuery: query,
            searchParams
        })
    } catch (error) {
        console.error('Semantic search error:', error)
        return NextResponse.json(
            { error: 'Failed to process semantic search' },
            { status: 500 }
        )
    }
}
