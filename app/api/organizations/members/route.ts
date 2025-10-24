import { NextRequest, NextResponse } from 'next/server';
import { initBaseAuth } from '@propelauth/node';

export const dynamic = 'force-dynamic'

// GET /api/organizations/members - Get organization members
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
    
    // Fetch organization members from PropelAuth
    const membersResponse = await client.fetchUsersInOrg({ 
      orgId,
      pageSize: 100, // Adjust as needed
      pageNumber: 0
    });
    
    console.log('PropelAuth members response:', membersResponse);
    
    // Extract users from the response
    const users = membersResponse.users || [];
    
    // Transform PropelAuth user data to match your frontend expectations
    const formattedMembers = users.map((user: any) => {
      // Extract name from email (part before @)
      const emailName = user.email.split('@')[0];
      
      return {
        userId: user.userId,
        email: user.email,
        firstName: user.firstName || emailName,
        lastName: user.lastName || '',
        roleInOrg: user.roleInOrg || 'Member', // Use the direct roleInOrg from PropelAuth
        createdAt: user.createdAt,
        lastActiveAt: user.lastActiveAt,
        enabled: user.enabled !== false, // Default to true if not specified
        locked: user.locked || false
      };
    });
    
    console.log('Formatted members:', formattedMembers);
    
    return NextResponse.json({
      success: true,
      members: formattedMembers,
      total: membersResponse.totalUsers || users.length,
      hasMore: membersResponse.hasMoreResults || false
    });
    
  } catch (error: any) {
    console.error('Error fetching organization members:', error);
    console.error('Error details:', {
      message: error.message,
      status: error.status,
      statusText: error.statusText
    });
    
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to fetch organization members',
        details: error.message 
      },
      { status: 500 }
    );
  }
}