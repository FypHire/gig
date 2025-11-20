/**
 * MongoDB Atlas Vector Search Utilities
 * Provides vector search functionality for semantic search and recommendations
 */

import { generateEmbedding } from './vectorEmbeddings'

export interface VectorSearchOptions {
  limit?: number
  numCandidates?: number
  minScore?: number
  filter?: Record<string, any>
}

export interface VectorSearchResult<T = any> {
  document: T
  score: number
}

/**
 * Perform vector search on a MongoDB collection
 * 
 * @param collection - Mongoose model or MongoDB collection
 * @param queryText - Text to search for
 * @param vectorField - Name of the vector field in the collection (default: 'embedding')
 * @param options - Search options
 */
export async function vectorSearch<T = any>(
  collection: any,
  queryText: string,
  vectorField: string = 'embedding',
  options: VectorSearchOptions = {}
): Promise<VectorSearchResult<T>[]> {
  const {
    limit = 10,
    numCandidates = 100,
    minScore = 0.7,
    filter = {}
  } = options

  try {
    // Generate embedding for query text
    const queryEmbedding = await generateEmbedding(queryText)

    // Build the aggregation pipeline
    const pipeline: any[] = [
      {
        $vectorSearch: {
          index: `${collection.collection.name}_vector_index`, // Index name convention
          path: vectorField,
          queryVector: queryEmbedding,
          numCandidates: numCandidates,
          limit: limit
        }
      },
      {
        $addFields: {
          score: { $meta: 'vectorSearchScore' }
        }
      }
    ]

    // Add filter if provided
    if (Object.keys(filter).length > 0) {
      pipeline.push({
        $match: filter
      })
    }

    // Filter by minimum score
    if (minScore > 0) {
      pipeline.push({
        $match: {
          score: { $gte: minScore }
        }
      })
    }

    // Execute the search
    // Mongoose aggregate returns a promise, not a cursor
    const results = await collection.aggregate(pipeline).exec()

    return results.map((doc: any) => ({
      document: doc,
      score: doc.score
    }))
  } catch (error) {
    console.error('Vector search error:', error)
    throw error
  }
}

/**
 * Find similar documents based on a reference document
 * 
 * @param collection - Mongoose model or MongoDB collection
 * @param referenceEmbedding - Vector embedding of the reference document
 * @param vectorField - Name of the vector field
 * @param options - Search options
 */
export async function findSimilar<T = any>(
  collection: any,
  referenceEmbedding: number[],
  vectorField: string = 'embedding',
  options: VectorSearchOptions = {}
): Promise<VectorSearchResult<T>[]> {
  const {
    limit = 10,
    numCandidates = 100,
    minScore = 0.7,
    filter = {}
  } = options

  try {
    const pipeline: any[] = [
      {
        $vectorSearch: {
          index: `${collection.collection.name}_vector_index`,
          path: vectorField,
          queryVector: referenceEmbedding,
          numCandidates: numCandidates,
          limit: limit
        }
      },
      {
        $addFields: {
          score: { $meta: 'vectorSearchScore' }
        }
      }
    ]

    if (Object.keys(filter).length > 0) {
      pipeline.push({ $match: filter })
    }

    if (minScore > 0) {
      pipeline.push({
        $match: {
          score: { $gte: minScore }
        }
      })
    }

    const results = await collection.aggregate(pipeline).exec()

    return results.map((doc: any) => ({
      document: doc,
      score: doc.score
    }))
  } catch (error) {
    console.error('Find similar error:', error)
    throw error
  }
}

/**
 * Hybrid search: Combines vector search with traditional text search
 * 
 * @param collection - Mongoose model or MongoDB collection
 * @param queryText - Text to search for
 * @param textSearchFields - Fields to perform text search on
 * @param vectorField - Name of the vector field
 * @param options - Search options
 */
export async function hybridSearch<T = any>(
  collection: any,
  queryText: string,
  textSearchFields: string[],
  vectorField: string = 'embedding',
  options: VectorSearchOptions = {}
): Promise<VectorSearchResult<T>[]> {
  const {
    limit = 10,
    numCandidates = 100,
    minScore = 0.5,
    filter = {}
  } = options

  try {
    // Generate embedding for vector search
    const queryEmbedding = await generateEmbedding(queryText)

    // Perform vector search
    const vectorResults = await collection.aggregate([
      {
        $vectorSearch: {
          index: `${collection.collection.name}_vector_index`,
          path: vectorField,
          queryVector: queryEmbedding,
          numCandidates: numCandidates,
          limit: limit * 2 // Get more candidates for merging
        }
      },
      {
        $addFields: {
          vectorScore: { $meta: 'vectorSearchScore' }
        }
      }
    ]).exec()

    // Perform text search
    const textSearchQuery: any = {
      $or: textSearchFields.map(field => ({
        [field]: { $regex: queryText, $options: 'i' }
      }))
    }

    if (Object.keys(filter).length > 0) {
      Object.assign(textSearchQuery, filter)
    }

    const textResults = await collection.find(textSearchQuery).limit(limit * 2).exec()

    // Merge and rank results
    const mergedResults = new Map<string, any>()

    // Add vector results with higher weight
    vectorResults.forEach((doc: any) => {
      const id = doc._id.toString()
      mergedResults.set(id, {
        document: doc,
        score: doc.vectorScore * 0.7 // 70% weight for vector search
      })
    })

    // Add text results with lower weight
    textResults.forEach((doc: any) => {
      const id = doc._id.toString()
      if (mergedResults.has(id)) {
        // Boost score if found in both searches
        const existing = mergedResults.get(id)
        existing.score += 0.3 // 30% weight for text search
      } else {
        mergedResults.set(id, {
          document: doc,
          score: 0.3
        })
      }
    })

    // Sort by score and filter by minimum score
    const results = Array.from(mergedResults.values())
      .filter(result => result.score >= minScore)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)

    return results
  } catch (error) {
    console.error('Hybrid search error:', error)
    throw error
  }
}
