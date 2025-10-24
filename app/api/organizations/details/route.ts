import { NextRequest, NextResponse } from 'next/server';
import { initBaseAuth } from '@propelauth/node';

export const dynamic = 'force-dynamic'

// GET /api/organizations/details - Get organization details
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
    
    // Fetch organization details
    const orgDetails = await client.fetchOrg(orgId);
    
    return NextResponse.json({
      success: true,
      organization: orgDetails
    });
    
  } catch (error: any) {
    console.error('Error fetching organization details:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch organization details',
        details: error.message 
      },
      { status: 500 }
    );
  }
}
