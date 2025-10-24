const API_BASE = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

const headers = {
  'Content-Type': 'application/json',
};

export interface OrganizationMember {
  userId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  userAssignedRole: string;
  status: string;
  joinedAt?: string;
}

export interface OrganizationDetails {
  orgId: string;
  name: string;
  domain?: string;
  status: string;
  createdAt?: string;
}

// Fetch organization members
export const fetchOrganizationMembers = async (orgId: string): Promise<OrganizationMember[]> => {
  try {
    const response = await fetch(`${API_BASE}/api/organizations/members?orgId=${orgId}`, {
      method: 'GET',
      headers,
    });

    if (!response.ok) {
      throw new Error('Failed to fetch organization members');
    }

    const result = await response.json();
    return result.members || [];
  } catch (error) {
    console.error('Error fetching organization members:', error);
    throw error;
  }
};

// Fetch organization details
export const fetchOrganizationDetails = async (orgId: string): Promise<OrganizationDetails> => {
  try {
    const response = await fetch(`${API_BASE}/api/organizations/details?orgId=${orgId}`, {
      method: 'GET',
      headers,
    });

    if (!response.ok) {
      throw new Error('Failed to fetch organization details');
    }

    const result = await response.json();
    return result.organization;
  } catch (error) {
    console.error('Error fetching organization details:', error);
    throw error;
  }
};
