import { Crown, Shield, Users, CheckCircle, Clock, X } from 'lucide-react';
import { OrgMember, PendingInvite } from './types';

export const getRoleIcon = (role: string) => {
  switch (role) {
    case 'Owner':
      return <Crown className="h-4 w-4 text-primary" />;
    case 'Admin':
      return <Shield className="h-4 w-4 text-accent" />;
    case 'Member':
      return <Users className="h-4 w-4 text-text_secondary-light dark:text-text_secondary-dark" />;
    default:
      return <Users className="h-4 w-4 text-text_secondary-light dark:text-text_secondary-dark" />;
  }
};

export const getStatusBadge = (member: OrgMember) => {
  const isActive = member.enabled && !member.locked;
  const status = isActive ? 'Active' : 'Inactive';
  const colorClass = isActive 
    ? 'bg-success/10 text-success' 
    : 'bg-danger/10 text-danger';
  
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${colorClass}`}>
      {status}
    </span>
  );
};

export const formatDate = (timestamp: number | string | null | undefined) => {
  // Handle invalid timestamps
  if (!timestamp || timestamp === 0 || timestamp === '0') {
    return 'Unknown date';
  }
  
  let date: Date;
  
  // Handle different timestamp formats
  if (typeof timestamp === 'string') {
    // If it's a string, try to parse it as ISO date or convert to number
    if (timestamp.includes('T') || timestamp.includes('-')) {
      // ISO date string
      date = new Date(timestamp);
    } else {
      // Try to parse as number
      const numTimestamp = parseInt(timestamp, 10);
      if (isNaN(numTimestamp)) {
        return 'Invalid date format';
      }
      // Check if it's in seconds (Unix timestamp) or milliseconds
      date = new Date(numTimestamp > 1000000000000 ? numTimestamp : numTimestamp * 1000);
    }
  } else {
    // It's a number
    // Check if it's in seconds (Unix timestamp) or milliseconds
    date = new Date(timestamp > 1000000000000 ? timestamp : timestamp * 1000);
  }
  
  // Check if the date is valid
  if (isNaN(date.getTime())) {
    return 'Invalid date';
  }
  
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const isExpired = (expiresAt: number | string | null | undefined) => {
  // Handle invalid timestamps
  if (!expiresAt || expiresAt === 0 || expiresAt === '0') {
    return true; // Consider invalid timestamps as expired
  }
  
  let timestamp: number;
  
  if (typeof expiresAt === 'string') {
    if (expiresAt.includes('T') || expiresAt.includes('-')) {
      // ISO date string
      timestamp = new Date(expiresAt).getTime();
    } else {
      // Try to parse as number
      const numTimestamp = parseInt(expiresAt, 10);
      if (isNaN(numTimestamp)) {
        return true; // Consider invalid timestamps as expired
      }
      // Check if it's in seconds (Unix timestamp) or milliseconds
      timestamp = numTimestamp > 1000000000000 ? numTimestamp : numTimestamp * 1000;
    }
  } else {
    // It's a number
    // Check if it's in seconds (Unix timestamp) or milliseconds
    timestamp = expiresAt > 1000000000000 ? expiresAt : expiresAt * 1000;
  }
  
  if (isNaN(timestamp)) {
    return true; // Consider invalid timestamps as expired
  }
  
  return Date.now() > timestamp;
};

export const getDaysUntilExpiration = (expiresAt: number | string | null | undefined) => {
  // Handle invalid timestamps
  if (!expiresAt || expiresAt === 0 || expiresAt === '0') {
    return 0;
  }
  
  let timestamp: number;
  
  if (typeof expiresAt === 'string') {
    if (expiresAt.includes('T') || expiresAt.includes('-')) {
      // ISO date string
      timestamp = new Date(expiresAt).getTime();
    } else {
      // Try to parse as number
      const numTimestamp = parseInt(expiresAt, 10);
      if (isNaN(numTimestamp)) {
        return 0;
      }
      // Check if it's in seconds (Unix timestamp) or milliseconds
      timestamp = numTimestamp > 1000000000000 ? numTimestamp : numTimestamp * 1000;
    }
  } else {
    // It's a number
    // Check if it's in seconds (Unix timestamp) or milliseconds
    timestamp = expiresAt > 1000000000000 ? expiresAt : expiresAt * 1000;
  }
  
  if (isNaN(timestamp)) {
    return 0;
  }
  
  const now = Date.now();
  const diffInMs = timestamp - now;
  const diffInDays = Math.ceil(diffInMs / (1000 * 60 * 60 * 24));
  
  return Math.max(0, diffInDays);
};

export const getMemberInitials = (firstName: string, lastName: string) => {
  const first = firstName?.charAt(0)?.toUpperCase() || '';
  const last = lastName?.charAt(0)?.toUpperCase() || '';
  return first + last;
};

export const sortMembersByName = (members: OrgMember[]) => {
  return [...members].sort((a, b) => {
    const nameA = `${a.firstName} ${a.lastName}`.toLowerCase();
    const nameB = `${b.firstName} ${b.lastName}`.toLowerCase();
    return nameA.localeCompare(nameB);
  });
};

export const sortMembersByRole = (members: OrgMember[]) => {
  const roleOrder = { 'Owner': 0, 'Admin': 1, 'Member': 2 };
  return [...members].sort((a, b) => {
    const roleA = roleOrder[a.roleInOrg as keyof typeof roleOrder] ?? 3;
    const roleB = roleOrder[b.roleInOrg as keyof typeof roleOrder] ?? 3;
    return roleA - roleB;
  });
};

export const getRoleColor = (role: string) => {
  switch (role) {
    case 'Owner':
      return 'text-yellow-600 bg-yellow-50';
    case 'Admin':
      return 'text-blue-600 bg-blue-50';
    case 'Member':
      return 'text-gray-600 bg-gray-50';
    default:
      return 'text-gray-600 bg-gray-50';
  }
};

export const getStatusIcon = (member: OrgMember) => {
  if (member.enabled && !member.locked) {
    return <CheckCircle className="h-4 w-4 text-success" />;
  }
  return <X className="h-4 w-4 text-danger" />;
};
