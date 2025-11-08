// Client-side utility for triggering resume analysis

export async function analyzeResume(userId: string, resumeText: string, resumeUrl?: string) {
  try {
    const response = await fetch('/api/resume/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        userId,
        resumeText,
        resumeUrl
      })
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Failed to analyze resume')
    }

    const data = await response.json()
    return data.analysis
  } catch (error) {
    console.error('Error analyzing resume:', error)
    throw error
  }
}

// Extract text from PDF file on client side
export async function extractTextFromPDFFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = async (e) => {
      try {
        const arrayBuffer = e.target?.result as ArrayBuffer
        
        // For client-side PDF parsing, you can use pdf.js
        // npm install pdfjs-dist
        // const pdfjsLib = await import('pdfjs-dist')
        // pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`
        
        // const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
        // let fullText = ''
        
        // for (let i = 1; i <= pdf.numPages; i++) {
        //   const page = await pdf.getPage(i)
        //   const textContent = await page.getTextContent()
        //   const pageText = textContent.items.map((item: any) => item.str).join(' ')
        //   fullText += pageText + '\n'
        // }
        
        // resolve(fullText)
        
        // For now, return a placeholder
        resolve('PDF text extraction requires pdfjs-dist library on client side')
      } catch (error) {
        reject(error)
      }
    }
    
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsArrayBuffer(file)
  })
}
