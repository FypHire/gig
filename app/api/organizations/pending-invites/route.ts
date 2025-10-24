import { NextRequest, NextResponse } from 'next/server';
import { initBaseAuth } from '@propelauth/node';

// GET /api/organizations/pending-invites - Get pending invites for organization
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const orgId = request.nextUrl.searchParams.get('orgId');
    
    if (!orgId) {
      return NextResponse.json(
        { error: 'Organization ID is required' },
        { status: 400 }
      );
    }

    const authUrl = process.env.NEXT_PUBLIC_PROPELAUTH_AUTH_URL;
    const apiKey = process.env.NEXT_PUBLIC_PROPELAUTH_API_KEY;

    if (!authUrl || !apiKey) {
      return NextResponse.json(
        { error: 'PropelAuth configuration missing' },
        { status: 500 }
      );
    }

    // Initialize PropelAuth client
    const client = initBaseAuth({
      authUrl: authUrl,
      apiKey: apiKey,
    });

    // Fetch pending invites
    const invites = await client.fetchPendingInvites({ orgId, pageSize: 100, pageNumber: 0 });

    return NextResponse.json({
      success: true,
      data: invites.invites || invites || [],
      total: invites.totalInvites || 0
    });

  } catch (error: any) {
    console.error('Error fetching pending invites:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to fetch pending invites',
        details: error.message 
      },
      { status: 500 }
    );
  }
}
