import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'

export const dynamic = 'force-dynamic'

// Course search aggregator - searches multiple platforms
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get('query') || ''
    const platform = searchParams.get('platform') || 'all'
    const level = searchParams.get('level') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    if (!query) {
      return NextResponse.json(
        { success: false, error: 'Search query is required' },
        { status: 400 }
      )
    }

    const courses: any[] = []

    // Search all free platforms in parallel
    const searchPromises = []

    if (platform === 'all' || platform === 'youtube') {
      searchPromises.push(searchYouTube(query, 10))
    }

    if (platform === 'all' || platform === 'freecodecamp') {
      searchPromises.push(searchFreeCodeCamp(query, 5))
    }

    if (platform === 'all' || platform === 'github') {
      searchPromises.push(searchGitHub(query, 5))
    }

    if (platform === 'all' || platform === 'mit') {
      searchPromises.push(searchMITOpenCourseWare(query, 5))
    }

    // Wait for all searches to complete
    const results = await Promise.all(searchPromises)
    results.forEach(platformResults => {
      courses.push(...platformResults)
    })

    // Filter by level if specified
    let filteredCourses = courses
    if (level) {
      filteredCourses = courses.filter(course => 
        course.level?.toLowerCase() === level.toLowerCase()
      )
    }

    // Pagination
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    const paginatedCourses = filteredCourses.slice(startIndex, endIndex)

    return NextResponse.json({
      success: true,
      data: paginatedCourses,
      pagination: {
        page,
        limit,
        total: filteredCourses.length,
        pages: Math.ceil(filteredCourses.length / limit)
      }
    })

  } catch (error: any) {
    console.error('Error searching courses:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to search courses' },
      { status: 500 }
    )
  }
}

// YouTube via multiple methods (Open Source, No API Key Required)
async function searchYouTube(query: string, maxResults: number = 10) {
  try {
    // Method 1: Try Invidious instances
    const invidious_instances = [
      'https://yewtu.be',
      'https://inv.riverside.rocks',
      'https://invidious.nerdvpn.de',
      'https://vid.puffyan.us',
      'https://invidious.projectsegfau.lt',
    ]
    
    for (const instance of invidious_instances) {
      try {
        const response = await fetch(
          `${instance}/api/v1/search?q=${encodeURIComponent(query + ' tutorial')}&type=video&sort_by=relevance`,
          { 
            headers: { 'Accept': 'application/json' },
            signal: AbortSignal.timeout(3000)
          }
        )

        if (response.ok) {
          const data = await response.json()
          if (data && data.length > 0) {
            return data.slice(0, maxResults).map((item: any) => ({
              id: item.videoId,
              title: item.title,
              description: item.description || item.descriptionHtml?.replace(/<[^>]*>/g, '') || '',
              thumbnail: item.videoThumbnails?.[0]?.url || `https://i.ytimg.com/vi/${item.videoId}/mqdefault.jpg`,
              platform: 'YouTube',
              url: `https://www.youtube.com/watch?v=${item.videoId}`,
              instructor: item.author,
              price: 'Free',
              level: 'All Levels',
              duration: item.lengthSeconds ? `${Math.floor(item.lengthSeconds / 60)} min` : 'Video',
              rating: null
            }))
          }
        }
      } catch (err) {
        continue
      }
    }
    
    // Method 2: Fallback to curated popular channels
    console.log('Invidious instances unavailable, using curated content')
    return getCuratedYouTubeCourses(query, maxResults)
    
  } catch (error) {
    console.error('YouTube search error:', error)
    return getCuratedYouTubeCourses(query, maxResults)
  }
}

// Database fallback - search curated courses from MongoDB
async function getCuratedYouTubeCourses(query: string, maxResults: number = 10) {
  try {
    await dbConnect()
    const Course = (await import('@/models/Course')).default
    
    const lowerQuery = query.toLowerCase()
    
    // Search database courses by keywords or title
    const dbCourses = await Course.find({
      isActive: true,
      $or: [
        { keywords: { $in: [lowerQuery] } },
        { title: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } }
      ]
    }).limit(maxResults).lean()
    
    if (dbCourses.length > 0) {
      return dbCourses.map((course: any) => ({
        id: course.videoId,
        title: course.title,
        description: course.description,
        thumbnail: course.thumbnail,
        platform: course.platform,
        url: course.url,
        instructor: course.instructor,
        price: course.price,
        level: course.level,
        duration: course.duration,
        rating: course.rating
      }))
    }
    
    // If no matches, return all active courses
    const allCourses = await Course.find({ isActive: true })
      .limit(maxResults)
      .lean()
    
    return allCourses.map((course: any) => ({
      id: course.videoId,
      title: course.title,
      description: course.description,
      thumbnail: course.thumbnail,
      platform: course.platform,
      url: course.url,
      instructor: course.instructor,
      price: course.price,
      level: course.level,
      duration: course.duration,
      rating: course.rating
    }))
  } catch (error) {
    console.error('Database fallback error:', error)
    return []
  }
}

// Free Code Camp (Open Source, No API Key)
async function searchFreeCodeCamp(query: string, maxResults: number = 5) {
  try {
    // Try Invidious first
    const instances = ['https://yewtu.be', 'https://inv.riverside.rocks']
    
    for (const instance of instances) {
      try {
        const response = await fetch(
          `${instance}/api/v1/search?q=${encodeURIComponent(query + ' freecodecamp')}&type=video`,
          { 
            headers: { 'Accept': 'application/json' },
            signal: AbortSignal.timeout(3000)
          }
        )

        if (response.ok) {
          const data = await response.json()
          if (data && data.length > 0) {
            return data.slice(0, maxResults).map((item: any) => ({
              id: item.videoId,
              title: item.title,
              description: item.description || '',
              thumbnail: item.videoThumbnails?.[0]?.url || `https://i.ytimg.com/vi/${item.videoId}/mqdefault.jpg`,
              platform: 'FreeCodeCamp',
              url: `https://www.youtube.com/watch?v=${item.videoId}`,
              instructor: 'FreeCodeCamp',
              price: 'Free',
              level: 'All Levels',
              duration: item.lengthSeconds ? `${Math.floor(item.lengthSeconds / 60)} min` : 'Full Course',
              rating: null
            }))
          }
        }
      } catch (err) {
        continue
      }
    }
    
    // Fallback: Return curated FreeCodeCamp courses
    return getCuratedFreeCodeCampCourses(query, maxResults)
  } catch (error) {
    console.error('FreeCodeCamp search error:', error)
    return getCuratedFreeCodeCampCourses(query, maxResults)
  }
}

async function getCuratedFreeCodeCampCourses(query: string, maxResults: number = 5) {
  try {
    await dbConnect()
    const Course = (await import('@/models/Course')).default
    
    // Search FreeCodeCamp courses from database
    const dbCourses = await Course.find({
      isActive: true,
      platform: 'YouTube',
      channel: 'freeCodeCamp.org',
      $or: [
        { keywords: { $in: [query.toLowerCase()] } },
        { title: { $regex: query, $options: 'i' } }
      ]
    }).limit(maxResults).lean()
    
    if (dbCourses.length > 0) {
      return dbCourses.map((course: any) => ({
        id: course.videoId,
        title: course.title,
        description: course.description,
        thumbnail: course.thumbnail,
        platform: 'FreeCodeCamp',
        url: course.url,
        instructor: course.instructor,
        price: course.price,
        level: course.level,
        duration: course.duration,
        rating: course.rating
      }))
    }
    
    // Return any FreeCodeCamp courses if no matches
    const allFCC = await Course.find({
      isActive: true,
      channel: 'freeCodeCamp.org'
    }).limit(maxResults).lean()
    
    return allFCC.map((course: any) => ({
      id: course.videoId,
      title: course.title,
      description: course.description,
      thumbnail: course.thumbnail,
      platform: 'FreeCodeCamp',
      url: course.url,
      instructor: course.instructor,
      price: course.price,
      level: course.level,
      duration: course.duration,
      rating: course.rating
    }))
  } catch (error) {
    console.error('FreeCodeCamp database fallback error:', error)
    return []
  }
}

// GitHub Learning Lab (Open Source)
async function searchGitHub(query: string, maxResults: number = 5) {
  try {
    // Search GitHub repositories with learning/tutorial/course topics
    const response = await fetch(
      `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}+topic:tutorial+topic:course+topic:learning&sort=stars&order=desc&per_page=${maxResults}`,
      {
        headers: {
          'Accept': 'application/vnd.github.v3+json',
          'User-Agent': 'FYPHire-Course-Search'
        }
      }
    )

    if (!response.ok) return []

    const data = await response.json()
    
    return data.items?.map((repo: any) => ({
      id: repo.id,
      title: repo.name,
      description: repo.description || 'GitHub learning repository',
      thumbnail: repo.owner.avatar_url,
      platform: 'GitHub',
      url: repo.html_url,
      instructor: repo.owner.login,
      price: 'Free',
      level: 'All Levels',
      duration: 'Self-paced',
      rating: repo.stargazers_count / 1000 // Convert stars to rating
    })) || []
  } catch (error) {
    console.error('GitHub search error:', error)
    return []
  }
}

// MIT OpenCourseWare (Open Source)
async function searchMITOpenCourseWare(query: string, maxResults: number = 5) {
  try {
    // Try Invidious instances
    const instances = ['https://yewtu.be', 'https://inv.riverside.rocks']
    
    for (const instance of instances) {
      try {
        const response = await fetch(
          `${instance}/api/v1/search?q=${encodeURIComponent(query + ' MIT OpenCourseWare')}&type=video`,
          { 
            headers: { 'Accept': 'application/json' },
            signal: AbortSignal.timeout(3000)
          }
        )

        if (response.ok) {
          const data = await response.json()
          if (data && data.length > 0) {
            return data.slice(0, maxResults).map((item: any) => ({
              id: item.videoId,
              title: item.title,
              description: item.description || '',
              thumbnail: item.videoThumbnails?.[0]?.url || `https://i.ytimg.com/vi/${item.videoId}/mqdefault.jpg`,
              platform: 'MIT OCW',
              url: `https://www.youtube.com/watch?v=${item.videoId}`,
              instructor: 'MIT',
              price: 'Free',
              level: 'University Level',
              duration: item.lengthSeconds ? `${Math.floor(item.lengthSeconds / 60)} min` : 'Lecture',
              rating: null
            }))
          }
        }
      } catch (err) {
        continue
      }
    }
    
    return []
  } catch (error) {
    console.error('MIT OCW search error:', error)
    return []
  }
}
