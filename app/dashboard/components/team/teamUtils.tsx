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

export const formatDate = (timestamp: number) => {
  return new Date(timestamp).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const isExpired = (expiresAt: number) => {
  return Date.now() > expiresAt;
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
