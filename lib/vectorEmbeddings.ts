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
 * Generate embeddings using Hugging Face Inference API (FREE with API key)
 * Uses Qwen/Qwen3-Embedding-8B model (optimized for multilingual embeddings)
 * Much more accurate than local TF-IDF approach
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  const apiKey = process.env.HUGGINGFACE_API_KEY;

  // Fallback to local method if no API key
  if (!apiKey) {
    console.warn('⚠️ HUGGINGFACE_API_KEY not found, using fallback local embeddings');
    return generateLocalEmbedding(text);
  }

  try {
    // Clean and prepare text
    const cleanText = text.replace(/\s+/g, ' ').trim().substring(0, 8000);

    // Use Hugging Face feature-extraction pipeline for multilingual-e5-large embeddings
    const response = await fetch(
      'https://router.huggingface.co/hf-inference/models/intfloat/multilingual-e5-large/pipeline/feature-extraction',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ inputs: cleanText }),
      }
    );

    if (!response.ok) {
      const error = await response.text().catch(() => 'Unknown error');
      // If rate limited or error, fall back to local method
      if (response.status === 429 || response.status === 503) {
        console.warn('⚠️ Hugging Face API rate limited, using fallback');
        return generateLocalEmbedding(text);
      }
      throw new Error(`Embedding API error: ${response.status} - ${error}`);
    }

    const result = await response.json();
    // Accept both array of arrays and single array
    if (Array.isArray(result)) {
      if (result.length === 0) {
        throw new Error('Empty embedding response');
      }
      // If first element is an array, use it; else use result directly
      if (Array.isArray(result[0])) {
        return result[0];
      } else {
        return result;
      }
    } else {
      throw new Error('Invalid embedding response format');
    }
  } catch (error) {
    console.error('Error generating embedding with Hugging Face:', error);
    console.warn('⚠️ Falling back to local embeddings');
    return generateLocalEmbedding(text);
  }
}

/**
 * Fallback: Generate simple TF-IDF style embeddings locally
 * Used when Hugging Face API is unavailable or no API key
 * Note: Qwen3-Embedding-8B has variable dimensions, fallback uses 1024
 */
function generateLocalEmbedding(text: string): number[] {
  // Clean and prepare text
  const cleanText = text.toLowerCase().replace(/\s+/g, ' ').trim()
  
  // Create a simple but effective embedding using text features
  // Using 1024 dimensions to match common embedding sizes
  const embedding = new Array(1024).fill(0)
  
  // Extract features
  const words = cleanText.split(' ')
  const chars = cleanText.split('')
  
  // Feature 1: Word-based features (first 340 dimensions)
  for (let i = 0; i < words.length && i < 340; i++) {
    const word = words[i]
    const hash = simpleHash(word)
    embedding[i] = Math.sin(hash) * 0.5 + 0.5
  }
  
  // Feature 2: Character n-grams (next 340 dimensions)
  for (let i = 0; i < chars.length - 2 && i < 340; i++) {
    const trigram = chars[i] + chars[i + 1] + chars[i + 2]
    const hash = simpleHash(trigram)
    embedding[340 + i] = Math.cos(hash) * 0.5 + 0.5
  }
  
  // Feature 3: Semantic keywords (last 344 dimensions)
  const keywords = [
    'react', 'javascript', 'typescript', 'node', 'python', 'java', 'senior', 'junior',
    'developer', 'engineer', 'frontend', 'backend', 'fullstack', 'remote', 'onsite',
    'experience', 'skills', 'team', 'project', 'design', 'api', 'database', 'cloud',
    'aws', 'azure', 'docker', 'kubernetes', 'agile', 'scrum', 'git', 'testing',
    'angular', 'vue', 'svelte', 'nextjs', 'nestjs', 'express', 'mongodb', 'postgresql',
    'mysql', 'redis', 'graphql', 'rest', 'microservices', 'ci', 'cd', 'devops'
  ]
  
  for (let i = 0; i < keywords.length && i < 344; i++) {
    const keyword = keywords[i]
    const count = (cleanText.match(new RegExp(keyword, 'g')) || []).length
    embedding[680 + i] = Math.min(count / 10, 1.0)
  }
  
  // Normalize the vector
  const magnitude = Math.sqrt(embedding.reduce((sum: number, val: number) => sum + val * val, 0))
  if (magnitude > 0) {
    for (let i = 0; i < embedding.length; i++) {
      embedding[i] = embedding[i] / magnitude
    }
  }
  
  return embedding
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
