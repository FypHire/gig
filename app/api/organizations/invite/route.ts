import { NextRequest, NextResponse } from 'next/server';
import { initBaseAuth } from '@propelauth/node';

// POST /api/organizations/invite - Invite user to organization
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { orgId, email, role } = body;

    if (!orgId || !email || !role) {
      return NextResponse.json(
        { error: 'Organization ID, email, and role are required' },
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

    // Invite user to organization
    const result = await client.inviteUserToOrg({ orgId, email, role });

    return NextResponse.json({
      success: true,
      message: `User ${email} invited to organization`,
      data: result
    });

  } catch (error: any) {
    console.error('Error inviting user to organization:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to invite user to organization',
        details: error.message 
      },
      { status: 500 }
    );
  }
}
