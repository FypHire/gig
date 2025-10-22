import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../lib/mongodb'
import JobPost from '../../../../models/JobPost'
import User from '../../../../models/User'

export async function GET(request: NextRequest) {
  try {
    await connectDB()
    
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json({ success: false, error: 'User ID is required' }, { status: 400 })
    }

    // Try to find user by authId first, then by _id as fallback
    let user = await User.findOne({ authId: userId })
    
    if (!user) {
      user = await User.findOne({ _id: userId })
    }

    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 })
    }

    console.log('Fetching stats for user:', user._id, 'authId:', user.authId)
    
    // Try to find jobs by both _id and authId
    let totalJobs = await JobPost.countDocuments({ postedBy: user._id })
    let activeJobs = await JobPost.countDocuments({ postedBy: user._id, isActive: true })
    let jobsWithApplications = await JobPost.find({ postedBy: user._id })
      .select('applicants applicationCount')
    let recentJobs = await JobPost.find({ postedBy: user._id })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title company createdAt applicationCount applicants isActive')
      .lean()

    // If no jobs found by _id, try by authId
    if (totalJobs === 0 && user.authId) {
      console.log('No jobs found by _id, trying authId:', user.authId)
      totalJobs = await JobPost.countDocuments({ postedBy: user.authId })
      activeJobs = await JobPost.countDocuments({ postedBy: user.authId, isActive: true })
      jobsWithApplications = await JobPost.find({ postedBy: user.authId })
        .select('applicants applicationCount')
      recentJobs = await JobPost.find({ postedBy: user.authId })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('title company createdAt applicationCount applicants isActive')
        .lean()
    }
    
    const totalApplications = jobsWithApplications.reduce((total, job) => {
      return total + (job.applicationCount || job.applicants?.length || 0)
    }, 0)

    console.log('Stats found:', { totalJobs, activeJobs, totalApplications, recentJobsCount: recentJobs.length })

    return NextResponse.json({
      success: true,
      stats: {
        totalJobs,
        activeJobs,
        totalApplications,
        recentJobs: recentJobs.map(job => ({
          _id: job._id,
          title: job.title,
          company: job.company,
          createdAt: job.createdAt,
          applicationCount: job.applicationCount || job.applicants?.length || 0,
          isActive: job.isActive
        }))
      }
    })
  } catch (error) {
    console.error('Error fetching professional stats:', error)
    return NextResponse.json({ success: false, error: 'Failed to fetch statistics' }, { status: 500 })
  }
}
