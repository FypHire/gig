// Utility functions for portfolio generation from resume

// Extract text from PDF on client-side using PDF.js
export async function extractTextFromPDF(file: File): Promise<string> {
  try {
    console.log('📄 Extracting text from PDF on client-side...')
    
    // Wait for PDF.js to load from CDN
    let attempts = 0
    while (!(window as any).pdfjsLib && attempts < 50) {
      console.log('⏳ Waiting for PDF.js to load from CDN...')
      await new Promise(resolve => setTimeout(resolve, 100))
      attempts++
    }
    
    if (!(window as any).pdfjsLib) {
      throw new Error('PDF.js failed to load from CDN')
    }
    
    const arrayBuffer = await file.arrayBuffer()
    const pdf = await (window as any).pdfjsLib.getDocument({ data: arrayBuffer }).promise
    
    console.log('📊 PDF loaded, pages:', pdf.numPages)
    
    let fullText = ''
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i)
      const textContent = await page.getTextContent()
      const pageText = textContent.items.map((item: any) => item.str).join(' ')
      fullText += pageText + '\n'
    }
    
    console.log('✅ Text extracted, length:', fullText.length)
    return fullText
  } catch (error) {
    console.error('❌ PDF extraction failed:', error)
    throw new Error(`Failed to extract text from PDF: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

// Generate portfolio from resume
export async function generatePortfolioFromResume(
  userId: string,
  resumeUrl: string,
  file?: File
): Promise<any> {
  try {
    console.log('🎨 Starting portfolio generation')
    
    // Extract text from PDF if file is provided
    let resumeText = ''
    if (file && file.type === 'application/pdf') {
      resumeText = await extractTextFromPDF(file)
    }
    
    console.log('📤 Sending request to /api/resume/generate-portfolio')
    
    const response = await fetch('/api/resume/generate-portfolio', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId,
        resumeText,
        resumeUrl
      })
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }))
      throw new Error(error.error || 'Portfolio generation failed')
    }

    const data = await response.json()
    console.log('✅ Portfolio generated:', data)
    
    return data.portfolio
  } catch (error) {
    console.error('❌ Portfolio generation error:', error)
    throw error
  }
}

// Analyze resume with AI
export async function analyzeResumeWithAI(
  userId: string,
  resumeUrl: string,
  file?: File
): Promise<any> {
  try {
    console.log('🤖 Starting AI analysis')
    
    // Extract text from PDF if file is provided
    let resumeText = ''
    if (file && file.type === 'application/pdf') {
      resumeText = await extractTextFromPDF(file)
    }
    
    console.log('📤 Sending request to /api/resume/analyze')
    
    const response = await fetch('/api/resume/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId,
        resumeText,
        resumeUrl: ''
      })
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }))
      throw new Error(error.error || 'Analysis failed')
    }

    const data = await response.json()
    console.log('✅ AI analysis complete:', data)
    
    return data.analysis
  } catch (error) {
    console.error('❌ AI analysis error:', error)
    throw error
  }
}
