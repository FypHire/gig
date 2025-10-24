import { Mail, Users, X, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useTeamData } from './useTeamData';
import InviteMemberModal from './InviteMemberModal';
import MembersTable from './MembersTable';

export default function TeamTab({ workspace, onOrganizationCreated }: { workspace: any; onOrganizationCreated?: () => void }) {
  const [showInviteModal, setShowInviteModal] = useState(false);
  
  const orgId = workspace?.orgId;
  const currentUserId = workspace?.currentUserId;
  
  const {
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
  } = useTeamData(orgId);

  const handleInviteSubmitWrapper = async (inviteForm: any) => {
    try {
      await handleInviteSubmit(inviteForm);
      setTimeout(() => setShowInviteModal(false), 1200);
    } catch (error) {
      // Error is already handled in the hook
    }
  };

  // Organization creation is handled automatically when professional verification is approved
  // No manual organization creation needed

  const isLoading = loadingMembers || loadingInvites;
  const hasError = membersError || invitesError;

  // Show message if no organization ID is available
  if (!orgId) {
    return (
      <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light dark:border-border-dark p-8">
        <div className="flex flex-col items-center text-center">
          <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <Users className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
            No Organization Found
          </h3>
          <p className="text-text_secondary-light dark:text-text_secondary-dark mb-4">
            You need to be part of an organization to manage team members.
          </p>
          <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mb-6">
            Your organization will be created automatically once your professional verification is approved by an admin.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Modal Animations */}
      <style jsx global>{`
        .modal-fade-in {
          animation: modal-fade-in 0.2s cubic-bezier(0.4,0,0.2,1);
        }
        @keyframes modal-fade-in {
          from { opacity: 0; transform: translateY(16px) scale(0.98);}
          to { opacity: 1; transform: translateY(0) scale(1);}
        }
        .backdrop-fade-in {
          animation: backdrop-fade-in 0.2s cubic-bezier(0.4,0,0.2,1);
        }
        @keyframes backdrop-fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center">
          <div className="h-12 w-12 flex items-center justify-center rounded-xl bg-primary/10 border-2 border-primary/20 mr-4">
            <Users className="h-7 w-7 text-primary" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark">Workspace Members</h2>
            {!isLoading && (
              <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mt-1">
                {members.length} member{members.length !== 1 ? 's' : ''}
                {pendingInvites.length > 0 && ` • ${pendingInvites.length} pending invite${pendingInvites.length !== 1 ? 's' : ''}`}
              </p>
            )}
          </div>
        </div>
        <button 
          className="btn-primary flex items-center space-x-2"
          onClick={() => setShowInviteModal(true)}
        >
          <Mail className='h-4 w-4' />
          <span>Invite Member</span>
        </button>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2 text-text_secondary-light dark:text-text_secondary-dark">Loading members...</span>
        </div>
      )}

      {/* Error State */}
      {hasError && !isLoading && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <X className="h-5 w-5 text-red-500" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800 dark:text-red-200">Error loading data</h3>
              <p className="text-sm text-red-700 dark:text-red-300 mt-1">{membersError || invitesError}</p>
            </div>
            <div className="ml-auto pl-3">
              <button
                onClick={refreshData}
                className="text-sm text-red-800 dark:text-red-200 hover:text-red-900 dark:hover:text-red-100 font-medium"
              >
                Try again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Members Table */}
      {!isLoading && !hasError && (
        <MembersTable 
          members={members} 
          pendingInvites={pendingInvites}
          onRemoveUser={handleRemoveUser}
          onChangeRole={handleChangeUserRole}
          loadingRemove={loadingRemove}
          loadingRoleChange={loadingRoleChange}
          currentUserId={currentUserId}
        />
      )}

      {/* Invite Member Modal */}
      <InviteMemberModal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        onSubmit={handleInviteSubmitWrapper}
        loading={loadingInvite}
      />
    </div>
  );
}
