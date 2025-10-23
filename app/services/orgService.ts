interface Organization {
  id: string;
  name: string;
  domain?: string;
  status: string;
}

const API_BASE = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

const headers = {
  'Content-Type': 'application/json',
};

export const createOrg = async (name: string, description?: string): Promise<Organization> => {
  try {
    console.log('Creating organization via service:', name);
    
    const response = await fetch(`${API_BASE}/api/org/create-org`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ orgName: name }),
    });

    if (!response.ok) {
      const err = await response.json();
      console.error('Organization creation failed:', err);
      
      // Handle PropelAuth validation errors
      if (err.error && err.error.includes('Name can only contain')) {
        throw new Error('Organization name can only contain letters, numbers, underscores, and spaces');
      }
      throw new Error(err.error || 'Failed to create organization');
    }

    const result = await response.json();
    console.log('Organization created successfully:', result);
    return result.data;
  } catch (error) {
    console.error('Error creating organization:', error);
    throw error;
  }
};
