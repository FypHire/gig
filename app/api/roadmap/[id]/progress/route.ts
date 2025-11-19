import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Roadmap from '@/models/Roadmap'

// PUT - Update progress (mark course/level complete)
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params
  try {
    await dbConnect()

    const body = await request.json()
    const { levelIndex, courseId, completed } = body

    console.log('🔄 [API PROGRESS] Update request:', { 
      roadmapId: params.id, 
      levelIndex, 
      courseId, 
      completed 
    })

    const roadmap = await Roadmap.findById(params.id)
    if (!roadmap) {
      console.error('❌ [API PROGRESS] Roadmap not found:', params.id)
      return NextResponse.json(
        { success: false, error: 'Roadmap not found' },
        { status: 404 }
      )
    }

    console.log('📚 [API PROGRESS] Found roadmap:', roadmap.title)
    console.log('📊 [API PROGRESS] Level count:', roadmap.levels.length)
    console.log('📊 [API PROGRESS] Courses in level:', roadmap.levels[levelIndex]?.courses?.length)

    // Update course completion
    if (courseId !== undefined) {
      const course = roadmap.levels[levelIndex].courses.find(
        (c: any) => c.id === courseId
      )
      if (course) {
        console.log('✅ [API PROGRESS] Found course, updating:', course.title)
        course.completed = completed
      } else {
        console.error('❌ [API PROGRESS] Course not found:', courseId)
      }
    }

    // Check if all courses in level are completed
    const allCoursesCompleted = roadmap.levels[levelIndex].courses.every(
      (c: any) => c.completed
    )

    if (allCoursesCompleted && !roadmap.levels[levelIndex].completed) {
      roadmap.levels[levelIndex].completed = true
      roadmap.currentLevel = Math.min(levelIndex + 1, roadmap.levels.length - 1)
    }

    // Calculate overall progress
    const totalCourses = roadmap.levels.reduce(
      (sum: number, level: any) => sum + level.courses.length,
      0
    )
    const completedCourses = roadmap.levels.reduce(
      (sum: number, level: any) =>
        sum + level.courses.filter((c: any) => c.completed).length,
      0
    )
    roadmap.overallProgress = Math.round((completedCourses / totalCourses) * 100)

    // Check if roadmap is completed
    if (roadmap.levels.every((l: any) => l.completed)) {
      roadmap.status = 'completed'
    }

    roadmap.lastAccessedAt = new Date()
    await roadmap.save()

    console.log('💾 [API PROGRESS] Saved successfully')
    console.log('📊 [API PROGRESS] Overall progress:', roadmap.overallProgress + '%')
    console.log('🎯 [API PROGRESS] Should show quiz:', allCoursesCompleted && !roadmap.levels[levelIndex].quizTaken)

    // Convert to plain object to ensure proper serialization
    const plainRoadmap = roadmap.toObject()

    return NextResponse.json({
      success: true,
      data: plainRoadmap,
      shouldShowQuiz: allCoursesCompleted && !roadmap.levels[levelIndex].quizTaken
    })

  } catch (error: any) {
    console.error('💥 [API PROGRESS] Error updating progress:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update progress' },
      { status: 500 }
    )
  }
}
