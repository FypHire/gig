import { useState, useEffect } from 'react';
import { useModalStore as useModal } from '../../../stores/modalStore';
import { useToast } from '../../../components/Toaster';
import { OrgMember, PendingInvite, InviteForm } from './types';

// API service functions using your existing API structure
const fetchUsersInOrg = async (orgId: string): Promise<OrgMember[]> => {
  if (!orgId) {
    throw new Error('Organization ID is required');
  }
  
  console.log('fetchUsersInOrg - Making API call with orgId:', orgId);
  
  const response = await fetch(`/api/organizations/members?orgId=${orgId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });
  
  console.log('fetchUsersInOrg - API response status:', response.status);
  
  const data = await response.json();
  console.log('fetchUsersInOrg - API response data:', data);
  console.log('fetchUsersInOrg - API response data.data:', data.data);
  console.log('fetchUsersInOrg - API response data.members:', data.members);
  
  if (!data.success) {
    throw new Error(data.error || 'Failed to fetch organization members');
  }
  
  const members = data.members || data.data || [];
  console.log('fetchUsersInOrg - Returning members:', members);
  return members;
};

const fetchPendingInvites = async (orgId: string): Promise<PendingInvite[]> => {
  if (!orgId) {
    throw new Error('Organization ID is required');
  }
  
  const response = await fetch(`/api/organizations/pending-invites?orgId=${orgId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });
  
  const data = await response.json();
  
  if (!data.success) {
    throw new Error(data.error || 'Failed to fetch pending invites');
  }
  
  // Ensure we always return an array
  const invites = data.data || [];
  return Array.isArray(invites) ? invites : [];
};

const inviteUserToOrg = async (orgId: string, email: string, role: string): Promise<void> => {
  if (!orgId) {
    throw new Error('Organization ID is required');
  }
  
  const response = await fetch('/api/organizations/invite', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ orgId, email, role }),
  });
  
  const data = await response.json();
  
  if (!data.success) {
    throw new Error(data.error || 'Failed to send invitation');
  }
};

const removeUserFromOrg = async (orgId: string, userId: string): Promise<void> => {
  if (!orgId) {
    throw new Error('Organization ID is required');
  }
  
  const response = await fetch('/api/organizations/remove-user', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ orgId, userId }),
  });
  
  const data = await response.json();
  
  if (!data.success) {
    throw new Error(data.error || 'Failed to remove user from organization');
  }
};

const changeUserRoleInOrg = async (orgId: string, userId: string, newRole: string): Promise<void> => {
  if (!orgId) {
    throw new Error('Organization ID is required');
  }
  
  const response = await fetch('/api/organizations/change-role', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ orgId, userId, role: newRole }),
  });
  
  const data = await response.json();
  
  if (!data.success) {
    throw new Error(data.error || 'Failed to change user role');
  }
};

export function useTeamData(orgId: string | undefined) {
  const [members, setMembers] = useState<OrgMember[]>([]);
  const [pendingInvites, setPendingInvites] = useState<PendingInvite[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(true);
  const [loadingInvites, setLoadingInvites] = useState(true);
  const [loadingInvite, setLoadingInvite] = useState(false);
  const [loadingRemove, setLoadingRemove] = useState(false);
  const [loadingRoleChange, setLoadingRoleChange] = useState(false);
  const [membersError, setMembersError] = useState<string | null>(null);
  const [invitesError, setInvitesError] = useState<string | null>(null);

  const { showError, showSuccess } = useModal();
  const { addToast } = useToast();

  const fetchMembers = async () => {
    if (!orgId) {
      console.log('useTeamData - No orgId provided, skipping fetchMembers');
      return;
    }
    
    console.log('useTeamData - Fetching members for orgId:', orgId);
    setLoadingMembers(true);
    setMembersError(null);
    try {
      const response = await fetchUsersInOrg(orgId);
      console.log('useTeamData - Members response:', response);
      console.log('useTeamData - Members array length:', response?.length);
      console.log('useTeamData - Setting members to:', response);
      setMembers(response);
    } catch (err: any) {
      console.error('useTeamData - Error fetching members:', err);
      const message = err.message || 'Failed to fetch organization members';
      setMembersError(message);
      showError(message);
    } finally {
      setLoadingMembers(false);
    }
  };

  const fetchPendingInvitesData = async () => {
    if (!orgId) return;
    
    setLoadingInvites(true);
    setInvitesError(null);
    try {
      const response = await fetchPendingInvites(orgId);
      setPendingInvites(response);
    } catch (err: any) {
      const message = err.message || 'Failed to fetch pending invites';
      setInvitesError(message);
      showError(message);
    } finally {
      setLoadingInvites(false);
    }
  };

  const handleInviteSubmit = async (inviteForm: InviteForm) => {
    if (!orgId) {
      showError('No organization found');
      return;
    }
    
    setLoadingInvite(true);
    try {
      await inviteUserToOrg(orgId, inviteForm.email, inviteForm.role);
      showSuccess('Invitation sent!');
      addToast({
        type: 'success',
        title: 'Invitation Sent',
        message: `Invitation sent to ${inviteForm.email}`
      });
      // Refresh both members and pending invites after successful invite
      await Promise.all([fetchMembers(), fetchPendingInvitesData()]);
    } catch (err: any) {
      const message = err.user_facing_error || err.message || 'Unable to send the request. Please try again.';
      showError(message);
      addToast({
        type: 'error',
        title: 'Invitation Failed',
        message: message
      });
      throw err;
    } finally {
      setLoadingInvite(false);
    }
  };

  const handleRemoveUser = async (userId: string, userName: string) => {
    if (!orgId) {
      showError('No organization found');
      return;
    }
    
    setLoadingRemove(true);
    try {
      await removeUserFromOrg(orgId, userId);
      showSuccess(`${userName} has been removed from the organization`);
      addToast({
        type: 'success',
        title: 'User Removed',
        message: `${userName} has been removed from the organization`
      });
      await fetchMembers();
    } catch (err: any) {
      const message = err.user_facing_error || err.message || 'Failed to remove user from organization';
      showError(message);
      addToast({
        type: 'error',
        title: 'Remove Failed',
        message: message
      });
      throw err;
    } finally {
      setLoadingRemove(false);
    }
  };

  const handleChangeUserRole = async (userId: string, newRole: string, userName: string) => {
    if (!orgId) {
      showError('No organization found');
      return;
    }
    
    setLoadingRoleChange(true);
    try {
      await changeUserRoleInOrg(orgId, userId, newRole);
      showSuccess(`${userName}'s role has been changed to ${newRole}`);
      addToast({
        type: 'success',
        title: 'Role Changed',
        message: `${userName}'s role has been changed to ${newRole}`
      });
      await fetchMembers();
    } catch (err: any) {
      const message = err.user_facing_error || err.message || 'Failed to change user role';
      showError(message);
      addToast({
        type: 'error',
        title: 'Role Change Failed',
        message: message
      });
      throw err;
    } finally {
      setLoadingRoleChange(false);
    }
  };

  const refreshData = () => {
    fetchMembers();
    fetchPendingInvitesData();
  };

  // Fetch data on mount
  useEffect(() => {
    if (orgId) {
      fetchMembers();
      fetchPendingInvitesData();
    } else {
      // If no orgId, set loading to false
      setLoadingMembers(false);
      setLoadingInvites(false);
    }
  }, [orgId]);

  return {
    members,
    pendingInvites,
    loadingMembers,
    loadingInvites,
    loadingInvite,
    loadingRemove,
    loadingRoleChange,
    membersError,
    invitesError,
    handleInviteSubmit,
    handleRemoveUser,
    handleChangeUserRole,
    refreshData,
  };
}
