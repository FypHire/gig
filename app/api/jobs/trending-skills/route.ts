import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../lib/mongodb'
import JobPost from '../../../../models/JobPost'

export const dynamic = 'force-dynamic'

// GET /api/jobs/trending-skills - Get most common skills from active job posts
export async function GET(request: NextRequest) {
  try {
    await connectDB()

    // Aggregate skills from all active job posts
    const skillCounts = await JobPost.aggregate([
      {
        $match: {
          isActive: true,
          skillsRequired: { $exists: true, $ne: [] }
        }
      },
      {
        $unwind: '$skillsRequired'
      },
      {
        $group: {
          _id: { $toLower: '$skillsRequired' }, // Case-insensitive grouping
          count: { $sum: 1 },
          originalName: { $first: '$skillsRequired' } // Keep original casing
        }
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: 10 // Top 10 skills
      },
      {
        $project: {
          _id: 0,
          name: '$originalName',
          count: 1
        }
      }
    ])

    // Also get tags from job posts for additional trending data
    const tagCounts = await JobPost.aggregate([
      {
        $match: {
          isActive: true,
          tags: { $exists: true, $ne: [] }
        }
      },
      {
        $unwind: '$tags'
      },
      {
        $group: {
          _id: { $toLower: '$tags' },
          count: { $sum: 1 },
          originalName: { $first: '$tags' }
        }
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: 5
      },
      {
        $project: {
          _id: 0,
          name: '$originalName',
          count: 1
        }
      }
    ])

    // Combine and deduplicate skills and tags
    const combinedMap = new Map<string, { name: string; count: number }>()
    
    skillCounts.forEach(skill => {
      const key = skill.name.toLowerCase()
      if (!combinedMap.has(key) || combinedMap.get(key)!.count < skill.count) {
        combinedMap.set(key, skill)
      }
    })
    
    tagCounts.forEach(tag => {
      const key = tag.name.toLowerCase()
      const existing = combinedMap.get(key)
      if (!existing) {
        combinedMap.set(key, tag)
      } else {
        // Add counts if both exist
        existing.count += tag.count
      }
    })

    // Convert to array and sort
    const trendingSkills = Array.from(combinedMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
      .map(skill => ({
        name: skill.name,
        jobs: skill.count,
        formattedJobs: formatJobCount(skill.count)
      }))

    return NextResponse.json({
      success: true,
      skills: trendingSkills,
      totalActiveJobs: await JobPost.countDocuments({ isActive: true })
    })
  } catch (error) {
    console.error('Error fetching trending skills:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch trending skills' },
      { status: 500 }
    )
  }
}

// Helper function to format job count
function formatJobCount(count: number): string {
  if (count >= 1000000) {
    return `${(count / 1000000).toFixed(1)}M JOBS`
  } else if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}K JOBS`
  } else {
    return `${count} JOBS`
  }
}
