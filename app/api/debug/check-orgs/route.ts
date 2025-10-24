import { NextRequest, NextResponse } from 'next/server'
import { initBaseAuth } from '@propelauth/node'

export const dynamic = 'force-dynamic'

// GET /api/debug/check-orgs - Check organizations in PropelAuth
export async function GET(request: NextRequest) {
  try {
    const authUrl = process.env.NEXT_PUBLIC_PROPELAUTH_AUTH_URL
    const apiKey = process.env.NEXT_PUBLIC_PROPELAUTH_API_KEY
    
    if (!authUrl || !apiKey) {
      return NextResponse.json(
        { error: 'PropelAuth configuration missing' },
        { status: 500 }
      )
    }
    
    // Initialize PropelAuth client
    const client = initBaseAuth({
      authUrl: authUrl,
      apiKey: apiKey,
    })
    
    // Note: PropelAuth doesn't have a direct "fetch all orgs" method
    // This endpoint is for debugging - you'll need to know the orgId
    const orgId = request.nextUrl.searchParams.get('orgId')
    
    if (!orgId) {
      return NextResponse.json(
        { error: 'Organization ID is required. Use ?orgId=YOUR_ORG_ID' },
        { status: 400 }
      )
    }
    
    // Fetch specific organization
    const org = await client.fetchOrg(orgId)
    
    return NextResponse.json({
      success: true,
      organization: org
    })
    
  } catch (error: any) {
    console.error('Error checking organizations:', error)
    return NextResponse.json(
      { 
        error: 'Failed to check organizations',
        details: error.message 
      },
      { status: 500 }
    )
  }
}
