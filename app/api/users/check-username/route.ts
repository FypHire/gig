import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../lib/mongodb'
import User from '../../../../models/User'

export const dynamic = 'force-dynamic'

// GET /api/users/check-username?username=johndoe&userId=<currentUserId>
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = request.nextUrl
        const username = searchParams.get('username')?.toLowerCase().trim()
        const currentUserId = searchParams.get('userId') // Exclude current user from check

        if (!username) {
            return NextResponse.json({ error: 'Username is required' }, { status: 400 })
        }

        // Validate format
        const usernameRegex = /^[a-z0-9_]{3,30}$/
        if (!usernameRegex.test(username)) {
            return NextResponse.json({
                available: false,
                error: 'Username must be 3-30 characters and contain only letters, numbers, and underscores'
            })
        }

        await connectDB()

        // Check if username is taken (exclude the current user)
        const query: any = { username }
        if (currentUserId) {
            query._id = { $ne: currentUserId }
        }

        const existing = await User.findOne(query).select('_id').lean()

        return NextResponse.json({
            available: !existing,
            username
        })
    } catch (error) {
        console.error('Error checking username:', error)
        return NextResponse.json({ error: 'Failed to check username' }, { status: 500 })
    }
}
