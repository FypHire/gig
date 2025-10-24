interface Organization {
  id?: string;
  orgId?: string;
  name: string;
  domain?: string;
  status: string;
  org_id?: string;
  members?: any[];
}

const API_BASE = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

const headers = {
  'Content-Type': 'application/json',
};

export const createOrg = async (
  name: string, 
  userId?: string, 
  description?: string
): Promise<Organization> => {
  try {
    console.log('Creating organization via service:', { name, userId });
    
    const response = await fetch(`${API_BASE}/api/organizations/create`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ 
        userId: userId,
        organizationName: name,
        userEmail: 'user@example.com' // This should be passed from the calling function
      }),
    });

    if (!response.ok) {
      let errorMessage = 'Failed to create organization';
      try {
        const err = await response.json();
        console.error('Organization creation failed:', err);
        errorMessage = err.error || err.message || errorMessage;
        
        // Handle PropelAuth validation errors
        if (errorMessage.includes('Name can only contain')) {
          throw new Error('Organization name can only contain letters, numbers, underscores, spaces, hyphens, and periods');
        }
      } catch (parseError) {
        // If we can't parse the error response, use status text
        errorMessage = response.statusText || errorMessage;
        console.error('Failed to parse error response:', parseError);
      }
      throw new Error(errorMessage);
    }

    const result = await response.json();
    console.log('Organization created successfully:', result);
    return result.data;
  } catch (error) {
    console.error('Error creating organization:', error);
    throw error;
  }
};

// Add user to organization using PropelAuth SDK
export const addUserToOrg = async (orgId: string, userId: string, role: string = 'Member'): Promise<void> => {
  try {
    console.log('Adding user to organization via PropelAuth SDK:', { orgId, userId, role });
    
    // Import PropelAuth SDK
    const { initBaseAuth } = await import('@propelauth/node');
    
    const authUrl = process.env.NEXT_PUBLIC_PROPELAUTH_AUTH_URL;
    const apiKey = process.env.NEXT_PUBLIC_PROPELAUTH_API_KEY;
    
    if (!authUrl || !apiKey) {
      throw new Error('PropelAuth configuration missing');
    }
    
    // Initialize PropelAuth client
    const client = initBaseAuth({
      authUrl: authUrl,
      apiKey: apiKey,
    });
    
    // Add user to organization using SDK
    // PropelAuth SDK expects an object parameter
    console.log('Calling PropelAuth addUserToOrg with:', { orgId, userId, role });
    await client.addUserToOrg({ orgId, userId, role });
    
    console.log('User added to organization successfully:', { orgId, userId, role });
    
  } catch (error) {
    console.error('Error adding user to organization:', error);
    throw error;
  }
};

// Function to ensure user has organization ID
export const ensureUserHasOrganization = async (userId: string, userEmail: string, companyName: string): Promise<{ success: boolean; organizationId?: string; message: string }> => {
  try {
    // First, try to create organization using the existing API
    const response = await fetch(`${API_BASE}/api/organizations/create`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        userId,
        organizationName: companyName,
        userEmail
      })
    });

    if (response.ok) {
      const data = await response.json();
      return {
        success: true,
        organizationId: data.data?.organizationId,
        message: 'Organization created successfully'
      };
    } else {
      const errorText = await response.text();
      console.error('Failed to create organization:', errorText);
      return {
        success: false,
        message: `Failed to create organization: ${errorText}`
      };
    }
  } catch (error) {
    console.error('Error ensuring user has organization:', error);
    return {
      success: false,
      message: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`
    };
  }
};