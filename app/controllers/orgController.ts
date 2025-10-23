import { NextRequest, NextResponse } from 'next/server';

// Mock authentication check (since you don't have API key)
const isAuthAvailable = () => {
  return true; // Always available for now
};

const authenticateApiKey = async (request: NextRequest) => {
  // Mock authentication - always return success
  return { success: true };
};

const handleApiError = (error: Error, context: string) => {
  console.error(`${context} Error:`, error);
  return NextResponse.json(
    { error: error.message || 'Internal server error' },
    { status: 500 }
  );
};

const createSuccessResponse = (data: any, message: string, status: number = 200) => {
  return NextResponse.json({
    success: true,
    message,
    data
  }, { status });
};

// Real PropelAuth API integration
const getAuth = () => {
  return {
    createOrg: async ({ name }: { name: string }) => {
      console.log('Creating real PropelAuth organization:', name);
      
      const propelauthApiKey = process.env.NEXT_PUBLIC_PROPELAUTH_API_KEY;
      const propelauthUrl = process.env.NEXT_PUBLIC_PROPELAUTH_AUTH_URL;
      
      if (!propelauthApiKey || !propelauthUrl) {
        throw new Error('PropelAuth configuration missing');
      }
      
      // Extract the base URL from the auth URL
      const baseUrl = propelauthUrl.replace('/auth', '');
      
      try {
        // Call PropelAuth's real API to create organization
        const response = await fetch(`${baseUrl}/api/backend/v1/org`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${propelauthApiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: name,
            domain: name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
          })
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to create organization in PropelAuth');
        }
        
        const orgData = await response.json();
        console.log('Real PropelAuth organization created:', orgData);
        return orgData;
        
      } catch (error) {
        console.error('Error calling PropelAuth API:', error);
        throw error;
      }
    }
  };
};

export async function createOrg(request: NextRequest) {
  try {
    console.log('=== ORG CONTROLLER START ===');
    
    if (!isAuthAvailable()) {
      return NextResponse.json({ error: 'Authentication service not available' }, { status: 503 });
    }

    const authResult = await authenticateApiKey(request);
    if (!authResult.success) {
      return handleApiError(new Error('Unauthorized'), 'Organization Create API');
    }

    const body = await request.json();
    const { orgName } = body;

    console.log('Organization creation request:', { orgName });

    if (!orgName) {
      return handleApiError(new Error('Missing orgName'), 'Organization Create API');
    }

    const auth = getAuth();
    const data = await auth.createOrg({ name: orgName });

    console.log('Organization created successfully:', data);

    return createSuccessResponse(data, 'Organization created successfully', 201);
  } catch (error: any) {
    console.error('Organization controller error:', error);
    
    // Handle PropelAuth specific validation errors
    if (error.message && error.message.includes('Name can only contain')) {
      return handleApiError(new Error('Organization name can only contain letters, numbers, underscores, and spaces'), 'Organization Create API');
    }
    return handleApiError(error, 'Organization Create API');
  }
}
