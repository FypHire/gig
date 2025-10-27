import React, { useState } from 'react';
import { Users, Check, Clock, MoreVertical, UserCheck, Trash2, Crown, X } from 'lucide-react';
import { OrgMember, PendingInvite } from './types';
import { getRoleIcon, getStatusBadge, formatDate, isExpired, getDaysUntilExpiration, getMemberInitials } from './teamUtils';

interface MembersTableProps {
  members: OrgMember[];
  pendingInvites: PendingInvite[];
  onRemoveUser: (userId: string, userName: string) => Promise<void>;
  onChangeRole: (userId: string, newRole: string, userName: string) => Promise<void>;
  loadingRemove: boolean;
  loadingRoleChange: boolean;
  currentUserId?: string;
}

export default function MembersTable({ 
  members, 
  pendingInvites, 
  onRemoveUser, 
  onChangeRole,
  loadingRemove,
  loadingRoleChange,
  currentUserId
}: MembersTableProps) {
  const [selectedMember, setSelectedMember] = useState<OrgMember | null>(null);
  const [showActionsModal, setShowActionsModal] = useState(false);
  const [actionMember, setActionMember] = useState<OrgMember | null>(null);

  const handleRemoveUser = async (member: OrgMember) => {
    const userName = `${member.firstName} ${member.lastName}`;
    await onRemoveUser(member.userId, userName);
    setShowActionsModal(false);
    setActionMember(null);
  };

  const handleChangeRole = async (userId: string, newRole: string, userName: string) => {
    await onChangeRole(userId, newRole, userName);
    setSelectedMember(null);
  };

  const openActionsModal = (member: OrgMember) => {
    setActionMember(member);
    setShowActionsModal(true);
  };

  const isOwner = (member: OrgMember) => member.roleInOrg === 'Owner';
  const isCurrentUser = (member: OrgMember) => member.userId === currentUserId;

  // Sort members: Owner first, then current user, then others alphabetically
  const sortedMembers = [...members].sort((a, b) => {
    // Owner always comes first
    if (isOwner(a) && !isOwner(b)) return -1;
    if (!isOwner(a) && isOwner(b)) return 1;
    
    // If both are owners or both are not owners, current user comes next
    if (isCurrentUser(a) && !isCurrentUser(b)) return -1;
    if (!isCurrentUser(a) && isCurrentUser(b)) return 1;
    
    // Then sort alphabetically by name
    const nameA = `${a.firstName} ${a.lastName}`.toLowerCase();
    const nameB = `${b.firstName} ${b.lastName}`.toLowerCase();
    return nameA.localeCompare(nameB);
  });

  const getRowClassName = (member: OrgMember) => {
    let className = 'border-b border-border-light dark:border-border-dark last:border-0 hover:bg-background-light/50 dark:hover:bg-background-dark/50 transition-colors';
    
    if (isOwner(member)) {
      className += ' bg-gradient-to-r from-primary/5 to-primary/10 border-l-4 border-l-primary';
    } else if (isCurrentUser(member)) {
      className += ' bg-gradient-to-r from-accent/5 to-accent/10 border-l-4 border-l-accent';
    }
    
    return className;
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-surface-light dark:bg-surface-dark rounded-lg shadow-lg border border-border-light dark:border-border-dark">
        <thead>
          <tr className="text-left text-text_secondary-light dark:text-text_secondary-dark text-sm border-b border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark">
            <th className="py-3 px-4 font-medium">Member</th>
            <th className="py-3 px-4 font-medium">Email</th>
            <th className="py-3 px-4 font-medium">Role</th>
            <th className="py-3 px-4 font-medium">Status</th>
            <th className="py-3 px-4 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {sortedMembers.length === 0 && pendingInvites.length === 0 ? (
            <tr>
              <td colSpan={5} className="py-12 text-center text-text_secondary-light dark:text-text_secondary-dark">
                <div className="flex flex-col items-center">
                  <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                    <Users className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">No members found</h3>
                  <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Invite your first team member to get started</p>
                </div>
              </td>
            </tr>
          ) : (
            <>
              {/* Active Members */}
              {sortedMembers.map((member) => (
                <tr 
                  key={member.userId} 
                  className={getRowClassName(member)}
                >
                  <td className="py-3 px-4 flex items-center space-x-3">
                    {member.pictureUrl ? (
                      <img 
                        src={member.pictureUrl} 
                        alt={`${member.firstName} ${member.lastName}`}
                        className="h-10 w-10 rounded-full object-cover border-2 border-border-light dark:border-border-dark"
                      />
                    ) : (
                      <div className="h-10 w-10 rounded-full bg-primary/10 border-2 border-primary/20 flex items-center justify-center">
                        <span className="text-sm font-medium text-primary">
                          {getMemberInitials(member.firstName, member.lastName)}
                        </span>
                      </div>
                    )}
                    <div>
                      <div className="font-medium text-text_primary-light dark:text-text_primary-dark flex items-center gap-2">
                        {member.firstName} {member.lastName}
                        {isOwner(member) && (
                          <Crown className="h-4 w-4 text-primary" />
                        )}
                        {isCurrentUser(member) && (
                          <span className="text-xs bg-accent/10 text-accent px-2 py-1 rounded-full font-medium">
                            You
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-text_primary-light dark:text-text_primary-dark">{member.email}</span>
                      {member.emailConfirmed && (
                        <Check className="h-4 w-4 text-success" />
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      {getRoleIcon(member.roleInOrg)}
                      <span className="text-text_primary-light dark:text-text_primary-dark font-medium">{member.roleInOrg}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    {getStatusBadge(member)}
                  </td>
                  <td className="py-3 px-4">
                    {!isOwner(member) ? (
                      <button 
                        className="text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark p-1 rounded transition-colors"
                        onClick={() => openActionsModal(member)}
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>
                    ) : (
                      <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">No actions available</span>
                    )}
                  </td>
                </tr>
              ))}
              
              {/* Pending Invites */}
              {pendingInvites.map((invite) => (
                <tr key={`${invite.inviteeEmail}-${invite.createdAt}`} className="border-b border-border-light dark:border-border-dark last:border-0 bg-accent/5">
                  <td className="py-3 px-4 flex items-center space-x-3">
                    <div className="h-10 w-10 rounded-full bg-accent/10 border-2 border-accent/20 flex items-center justify-center">
                      <Clock className="h-4 w-4 text-accent" />
                    </div>
                    <div>
                      <div className="font-medium text-text_primary-light dark:text-text_primary-dark">
                        {invite.inviteeEmail}
                      </div>
                      <div className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Pending invitation</div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-text_primary-light dark:text-text_primary-dark">{invite.inviteeEmail}</span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      {getRoleIcon(invite.roleInOrg)}
                      <span className="text-text_primary-light dark:text-text_primary-dark font-medium">{invite.roleInOrg}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    {isExpired(invite.expiresAt) ? (
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-300">
                        Expired
                      </span>
                    ) : (
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-accent/10 text-accent">
                        {(() => {
                          const daysLeft = getDaysUntilExpiration(invite.expiresAt);
                          return daysLeft === 0 ? 'Expires today' : 
                                 daysLeft === 1 ? '1 day left' : 
                                 `${daysLeft} days left`;
                        })()}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <div className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                      Invited {formatDate(invite.createdAt)}
                    </div>
                  </td>
                </tr>
              ))}
            </>
          )}
        </tbody>
      </table>

      {/* Actions Modal */}
      {showActionsModal && actionMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowActionsModal(false)}></div>
          <div className="relative bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 p-6 w-full max-w-md mx-4 transform transition-all duration-300 scale-100" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Member Actions</h3>
              <button
                onClick={() => setShowActionsModal(false)}
                className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="mb-6">
              <div className="flex items-center space-x-3 mb-4">
                {actionMember.pictureUrl ? (
                  <img 
                    src={actionMember.pictureUrl} 
                    alt={`${actionMember.firstName} ${actionMember.lastName}`}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="h-12 w-12 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                      {getMemberInitials(actionMember.firstName, actionMember.lastName)}
                    </span>
                  </div>
                )}
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    {actionMember.firstName} {actionMember.lastName}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">{actionMember.email}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-300">Role: {actionMember.roleInOrg}</div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => {
                  setSelectedMember(actionMember);
                  setShowActionsModal(false);
                }}
                disabled={loadingRoleChange}
                className="w-full flex items-center justify-between p-4 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                <div className="flex items-center">
                  <UserCheck className="h-5 w-5 text-gray-600 dark:text-gray-400 mr-3" />
                  <div className="text-left">
                    <div className="font-medium text-gray-900 dark:text-white">Change Role</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Modify user permissions</div>
                  </div>
                </div>
                {loadingRoleChange && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900 dark:border-white"></div>}
              </button>
              
              <button
                onClick={() => handleRemoveUser(actionMember)}
                disabled={loadingRemove}
                className="w-full flex items-center justify-between p-4 border border-red-200 dark:border-red-600 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                <div className="flex items-center">
                  <Trash2 className="h-5 w-5 text-red-600 dark:text-red-400 mr-3" />
                  <div className="text-left">
                    <div className="font-medium text-red-900 dark:text-red-300">Remove User</div>
                    <div className="text-sm text-red-600 dark:text-red-400">Remove from organization</div>
                  </div>
                </div>
                {loadingRemove && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Change Role Modal */}
      {selectedMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setSelectedMember(null)}></div>
          <div className="relative bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 p-6 w-full max-w-lg mx-4 transform transition-all duration-300 scale-100" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Change User Role</h3>
              <button
                onClick={() => setSelectedMember(null)}
                className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="mb-6">
              <div className="flex items-center space-x-3 mb-4">
                {selectedMember.pictureUrl ? (
                  <img 
                    src={selectedMember.pictureUrl} 
                    alt={`${selectedMember.firstName} ${selectedMember.lastName}`}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                ) : (
                  <div className="h-10 w-10 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                      {getMemberInitials(selectedMember.firstName, selectedMember.lastName)}
                    </span>
                  </div>
                )}
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    {selectedMember.firstName} {selectedMember.lastName}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">{selectedMember.email}</div>
                </div>
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-300">
                Current role: <span className="font-medium">{selectedMember.roleInOrg}</span>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Select New Role
                </label>
                <div className="space-y-2">
                  {['Admin', 'Member'].map((role) => (
                    <button
                      key={role}
                      onClick={() => handleChangeRole(selectedMember.userId, role, `${selectedMember.firstName} ${selectedMember.lastName}`)}
                      disabled={loadingRoleChange}
                      className="w-full flex items-center justify-between p-3 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-gray-900 dark:text-white"
                    >
                      <span className="font-medium">{role}</span>
                      {loadingRoleChange && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900 dark:border-white"></div>}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
