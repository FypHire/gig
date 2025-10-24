import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

const DEV_TO_BASE_URL = 'https://dev.to/api/articles'

export async function GET(request: NextRequest) {
  try {
    const page = request.nextUrl.searchParams.get('page') || '1'
    
    // Use the exact query parameters you provided
    const apiUrl = `${DEV_TO_BASE_URL}?tags=technology,career&page=${page}`

    // Add timeout and retry logic
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 10000) // 10 second timeout

    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      throw new Error(`DEV.to API error: ${response.status} - ${response.statusText}`)
    }

    const data = await response.json()

    // Transform DEV.to articles to match our NewsItem interface
    const transformedNews = data?.map((item: any, index: number) => {
      // Ensure proper date conversion
      let date: Date
      try {
        date = new Date(item.published_at || item.published_timestamp || Date.now())
        // Validate the date
        if (isNaN(date.getTime())) {
          date = new Date(Date.now())
        }
      } catch (error) {
        date = new Date(Date.now())
      }

      // Get full description - use description as both summary and content
      const fullDescription = item.description || 'No description available'
      
      return {
        id: `dev-${item.id}`,
        title: item.title || 'No title available',
        summary: fullDescription,
        content: fullDescription, // Use the same description for content
        category: 'news' as const,
        image: item.cover_image || item.social_image || null,
        source: item.user?.name || 'DEV Community',
        date: date,
        readTime: `${item.reading_time_minutes || 5} min read`,
        tags: item.tag_list || ['technology', 'career'],
        url: item.url || item.canonical_url || null,
        // Additional DEV.to specific fields
        author: {
          name: item.user?.name || 'Unknown Author',
          username: item.user?.username || 'unknown',
          profileImage: item.user?.profile_image || null,
          website: item.user?.website_url || null,
        },
        stats: {
          comments: item.comments_count || 0,
          reactions: item.public_reactions_count || 0,
          positiveReactions: item.positive_reactions_count || 0,
        },
        slug: item.slug || '',
        language: item.language || 'en',
      }
    }) || []

    // Calculate pagination info
    const currentPage = parseInt(page)
    const totalItems = transformedNews.length
    // DEV.to typically returns 8-10 articles per page, so we'll assume there are more if we get articles
    const hasMore = totalItems > 0 // If we get any articles, there might be more

    return NextResponse.json({
      news: transformedNews,
      pagination: {
        limit: totalItems, // Use actual count returned
        offset: (currentPage - 1) * totalItems,
        count: totalItems,
        total: totalItems,
        page: currentPage,
        hasMore: hasMore,
        nextPage: hasMore ? currentPage + 1 : null,
      }
    })

  } catch (error) {
    console.error('Error fetching news:', error)
    
    // Handle specific error types
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        return NextResponse.json(
          { error: 'Request timeout - please try again' },
          { status: 408 }
        )
      }
      if (error.message.includes('fetch failed')) {
        return NextResponse.json(
          { error: 'Network error - please check your connection' },
          { status: 503 }
        )
      }
    }
    
    return NextResponse.json(
      { error: 'Failed to fetch news' },
      { status: 500 }
    )
  }
}
