/**
 * Vector Embeddings Utility
 * Generates embeddings for text using OpenRouter API
 */

interface EmbeddingResponse {
  embedding: number[]
  model: string
  usage: {
    prompt_tokens: number
    total_tokens: number
  }
}

/**
 * Generate simple TF-IDF style embeddings locally (NO API CALLS)
 * Creates a 384-dimension vector based on text features
 * This is a simplified approach that works offline and is completely free
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  try {
    // Clean and prepare text
    const cleanText = text.toLowerCase().replace(/\s+/g, ' ').trim()
    
    // Create a simple but effective embedding using text features
    const embedding = new Array(384).fill(0)
    
    // Extract features
    const words = cleanText.split(' ')
    const chars = cleanText.split('')
    
    // Feature 1: Word-based features (first 128 dimensions)
    for (let i = 0; i < words.length && i < 128; i++) {
      const word = words[i]
      const hash = simpleHash(word)
      embedding[i] = Math.sin(hash) * 0.5 + 0.5
    }
    
    // Feature 2: Character n-grams (next 128 dimensions)
    for (let i = 0; i < chars.length - 2 && i < 128; i++) {
      const trigram = chars[i] + chars[i + 1] + chars[i + 2]
      const hash = simpleHash(trigram)
      embedding[128 + i] = Math.cos(hash) * 0.5 + 0.5
    }
    
    // Feature 3: Semantic keywords (last 128 dimensions)
    const keywords = [
      'react', 'javascript', 'typescript', 'node', 'python', 'java', 'senior', 'junior',
      'developer', 'engineer', 'frontend', 'backend', 'fullstack', 'remote', 'onsite',
      'experience', 'skills', 'team', 'project', 'design', 'api', 'database', 'cloud',
      'aws', 'azure', 'docker', 'kubernetes', 'agile', 'scrum', 'git', 'testing'
    ]
    
    for (let i = 0; i < keywords.length && i < 128; i++) {
      const keyword = keywords[i]
      const count = (cleanText.match(new RegExp(keyword, 'g')) || []).length
      embedding[256 + i] = Math.min(count / 10, 1.0)
    }
    
    // Normalize the vector
    const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0))
    if (magnitude > 0) {
      for (let i = 0; i < embedding.length; i++) {
        embedding[i] = embedding[i] / magnitude
      }
    }
    
    return embedding
  } catch (error) {
    console.error('Error generating embedding:', error)
    throw error
  }
}

/**
 * Simple hash function for strings
 */
function simpleHash(str: string): number {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32-bit integer
  }
  return hash / 2147483647 // Normalize to -1 to 1
}

/**
 * Generate embeddings for multiple texts in batch
 * Processes sequentially to avoid rate limits on free API
 */
export async function generateEmbeddingsBatch(texts: string[]): Promise<number[][]> {
  try {
    const embeddings: number[][] = []
    
    for (const text of texts) {
      const embedding = await generateEmbedding(text)
      embeddings.push(embedding)
      
      // Small delay to avoid rate limiting (free API)
      await new Promise(resolve => setTimeout(resolve, 200))
    }
    
    return embeddings
  } catch (error) {
    console.error('Error generating embeddings batch:', error)
    throw error
  }
}

/**
 * Calculate cosine similarity between two vectors
 * Used for client-side similarity calculations
 */
export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length) {
    throw new Error('Vectors must have the same length')
  }

  let dotProduct = 0
  let normA = 0
  let normB = 0

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i]
    normA += vecA[i] * vecA[i]
    normB += vecB[i] * vecB[i]
  }

  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB))
}

/**
 * Prepare text for embedding generation
 * Combines multiple fields into a searchable text
 */
export function prepareTextForEmbedding(fields: Record<string, any>): string {
  const parts: string[] = []

  for (const [key, value] of Object.entries(fields)) {
    if (value) {
      if (Array.isArray(value)) {
        parts.push(value.join(' '))
      } else if (typeof value === 'string') {
        parts.push(value)
      } else if (typeof value === 'object') {
        parts.push(JSON.stringify(value))
      }
    }
  }

  return parts.join(' ').replace(/\s+/g, ' ').trim()
}
