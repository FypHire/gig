import { NextRequest, NextResponse } from 'next/server';
import { initBaseAuth } from '@propelauth/node';

// POST /api/organizations/remove-user - Remove user from organization
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { orgId, userId } = body;

    if (!orgId || !userId) {
      return NextResponse.json(
        { error: 'Organization ID and user ID are required' },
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

    // Remove user from organization
    const result = await client.removeUserFromOrg({ orgId, userId });

    return NextResponse.json({
      success: true,
      message: 'User removed from organization successfully',
      data: result
    });

  } catch (error: any) {
    console.error('Error removing user from organization:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to remove user from organization',
        details: error.message 
      },
      { status: 500 }
    );
  }
}
