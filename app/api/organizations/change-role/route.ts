import { NextRequest, NextResponse } from 'next/server';
import { initBaseAuth } from '@propelauth/node';

// POST /api/organizations/change-role - Change user role in organization
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { orgId, userId, role } = body;

    if (!orgId || !userId || !role) {
      return NextResponse.json(
        { error: 'Organization ID, user ID, and role are required' },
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

    // Change user role in organization
    const result = await client.changeUserRoleInOrg({ orgId, userId, role });

    return NextResponse.json({
      success: true,
      message: 'User role changed successfully',
      data: result
    });

  } catch (error: any) {
    console.error('Error changing user role:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to change user role',
        details: error.message 
      },
      { status: 500 }
    );
  }
}
