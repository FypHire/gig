'use client'

import React, { useState, useEffect } from 'react'
import { useAuthInfo, useRedirectFunctions } from '@propelauth/react'
import { useUserStore as useUser } from '../../stores/userStore'
import { Users, Crown, Mail, UserPlus, MoreVertical, CheckCircle, Clock, X } from 'lucide-react'
import { useModalStore as useModal } from '../../stores/modalStore'
import { useToast } from '../../components/Toaster'

interface TeamMember {
  userId: string
  email: string
  firstName: string
  lastName: string
  userAssignedRole: string
  status: 'active' | 'pending' | 'inactive'
  joinedAt?: string
}

interface InviteMemberModalProps {
  isOpen: boolean
  onClose: () => void
  onInvite: (email: string, role: string) => void
}

function InviteMemberModal({ isOpen, onClose, onInvite }: InviteMemberModalProps) {
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('Member')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return

    setLoading(true)
    try {
      await onInvite(email.trim(), role)
      setEmail('')
      setRole('Member')
      onClose()
    } catch (error) {
      console.error('Error inviting member:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-background-light dark:bg-background-dark rounded-xl shadow-xl border border-border-light dark:border-border-dark w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-border-light dark:border-border-dark">
          <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark">
            Invite Team Member
          </h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-surface-light dark:hover:bg-surface-dark rounded-lg transition-colors"
          >
            <X size={20} className="text-text_secondary-light dark:text-text_secondary-dark" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
              Email Address *
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="colleague@company.com"
              className="w-full px-3 py-2 border border-border-light dark:border-border-dark rounded-lg bg-background-light dark:bg-background-dark text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark focus:outline-none focus:ring-2 focus:ring-primary/20"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
              Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3 py-2 border border-border-light dark:border-border-dark rounded-lg bg-background-light dark:bg-background-dark text-text_primary-light dark:text-text_primary-dark focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="Member">Member</option>
              <option value="Admin">Admin</option>
              <option value="Owner">Owner</option>
            </select>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-border-light dark:border-border-dark rounded-lg text-text_primary-light dark:text-text_primary-dark hover:bg-surface-light dark:hover:bg-surface-dark transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !email.trim()}
              className="flex-1 px-4 py-2 bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                  Inviting...
                </>
              ) : (
                <>
                  <UserPlus size={16} />
                  Send Invite
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function TeamManagement() {
  const authInfo = useAuthInfo()
  const { user } = useUser()
  const { redirectToOrgPage } = useRedirectFunctions()
  const { showSuccess, showError } = useModal()
  const { addToast } = useToast()

  const [members, setMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)
  const [showInviteModal, setShowInviteModal] = useState(false)
  const [currentOrg, setCurrentOrg] = useState<any>(null)
  const [organizationDetails, setOrganizationDetails] = useState<any>(null)

  useEffect(() => {
    const loadMembers = async () => {
      try {
        setLoading(true)
        
        // Get user ID from UserContext
        if (user?._id) {
          console.log('Loading members for user:', user._id)
          
          const response = await fetch(`/api/professionals/details?userId=${user._id}`)
          const data = await response.json()
          
          console.log('Professional details response:', data);
          
          if (data.success && data.professionalDetails?.organizationId) {
            const orgId = data.professionalDetails.organizationId
            const orgName = data.professionalDetails.organizationName
            console.log('Loading members for organization:', orgId, orgName)
            setCurrentOrg({ id: orgId, name: orgName })
            setOrganizationDetails({
              id: orgId,
              name: orgName,
              status: data.professionalDetails.organizationStatus || 'active'
            })
            
            // Fetch members from our API
            const membersResponse = await fetch(`/api/organizations/members?orgId=${orgId}`)
            const membersData = await membersResponse.json()
            
            // ADD THIS DEBUG LOG
            console.log('Full API response:', membersData);
            console.log('Members array:', membersData.members);
            console.log('Members count:', membersData.members?.length);
            
            if (membersData.success && membersData.members && membersData.members.length > 0) {
              const formattedMembers: TeamMember[] = membersData.members.map((member: any) => {
                // If this is the current user and they created the organization, show them as Owner
                const isCurrentUser = member.userId === user.authId || member.email === user.email;
                const role = isCurrentUser ? 'Owner' : (member.roleInOrg || 'Member');
                
                return {
                  userId: member.userId,
                  email: member.email,
                  firstName: member.firstName || '',
                  lastName: member.lastName || '',
                  userAssignedRole: role,
                  status: 'active', // PropelAuth users are active by default
                  joinedAt: member.createdAt || new Date().toISOString()
                };
              })
              
              setMembers(formattedMembers)
            } else {
              // If no members found, show the current user as owner
              setMembers([{
                userId: user._id,
                email: user.email || '',
                firstName: user.name?.split(' ')[0] || '',
                lastName: user.name?.split(' ').slice(1).join(' ') || '',
                userAssignedRole: 'Owner',
                status: 'active' as const,
                joinedAt: new Date().toISOString()
              }])
            }
          } else {
            // No organization found
            setMembers([])
            setCurrentOrg(null)
            setOrganizationDetails(null)
          }
        } else {
          // User not logged in
          setMembers([])
          setCurrentOrg(null)
        }
      } catch (error) {
        console.error('Error loading team members:', error)
        showError('Failed to load team members')
      } finally {
        setLoading(false)
      }
    }

    if (user?._id) {
      loadMembers()
    }
  }, [user?._id, showError])

          const handleInviteMember = async (email: string, role: string) => {
            try {
              if (!currentOrg) {
                showError('No organization found. Please wait for your professional verification to be approved by an admin.')
                addToast({
                  type: 'error',
                  title: 'No Organization',
                  message: 'Your organization will be created automatically once your professional verification is approved by an admin.'
                })
                return
              }
              
              // Use PropelAuth's organization invite functionality
              // This will redirect to PropelAuth's invite page
              redirectToOrgPage()
              
              showSuccess(`Redirecting to PropelAuth to invite ${email}`)
              addToast({
                type: 'success',
                title: 'Redirecting to PropelAuth',
                message: `You will be redirected to PropelAuth to invite ${email}`
              })
            } catch (error) {
              console.error('Error inviting member:', error)
              showError('Failed to send invitation')
              addToast({
                type: 'error',
                title: 'Invitation Failed',
                message: 'There was an error sending the invitation. Please try again.'
              })
            }
          }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400'
      case 'pending':
        return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400'
      case 'inactive':
        return 'bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-400'
      default:
        return 'bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-400'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle size={12} />
      case 'pending':
        return <Clock size={12} />
      default:
        return <X size={12} />
    }
  }

  const getRoleIcon = (role: string) => {
    if (role === 'Owner' || role === 'Admin') {
      return <Crown size={16} className="text-yellow-500" />
    }
    return <Users size={16} className="text-text_secondary-light dark:text-text_secondary-dark" />
  }

  if (loading) {
    return (
      <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-6">
        <div className="flex items-center justify-center py-12">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
            <span className="text-text_secondary-light dark:text-text_secondary-dark">Loading team members...</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Organization Info */}
      {organizationDetails && (
        <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center border-2 border-primary/20">
              <span className="text-primary font-bold text-lg">
                {organizationDetails.name?.charAt(0) || 'O'}
              </span>
            </div>
            <div>
              <h3 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark">
                {organizationDetails.name}
              </h3>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm text-green-500 font-medium">Active Organization</span>
              </div>
            </div>
          </div>
          <p className="text-text_secondary-light dark:text-text_secondary-dark">
            You are the owner of this organization and can manage team members.
          </p>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark">
            Team Members
          </h2>
          <p className="text-text_secondary-light dark:text-text_secondary-dark mt-1">
            {organizationDetails ? 
              `Manage team members for ${organizationDetails.name}` : 
              'Manage developer access to the Super Admin panel'
            }
          </p>
        </div>
        <button
          onClick={() => setShowInviteModal(true)}
          disabled={!currentOrg}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors font-medium ${
            currentOrg 
              ? 'bg-primary text-black hover:bg-primary/90' 
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          <UserPlus size={20} />
          Invite Member
        </button>
      </div>

      {/* Team Members Table */}
      <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-background-light dark:bg-background-dark border-b border-border-light dark:border-border-dark">
              <tr>
                <th className="text-left py-4 px-6 text-sm font-semibold text-text_primary-light dark:text-text_primary-dark">
                  Member
                </th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-text_primary-light dark:text-text_primary-dark">
                  Email
                </th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-text_primary-light dark:text-text_primary-dark">
                  Role
                </th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-text_primary-light dark:text-text_primary-dark">
                  Status
                </th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-text_primary-light dark:text-text_primary-dark">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {members.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12">
                    <div className="flex flex-col items-center gap-3">
                      <Users size={48} className="text-text_secondary-light dark:text-text_secondary-dark" />
                      <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark">
                        {currentOrg ? 'No team members yet' : 'No organization found'}
                      </h3>
                      <p className="text-text_secondary-light dark:text-text_secondary-dark">
                        {currentOrg 
                          ? `Invite your first team member to get started with ${organizationDetails?.name || 'your organization'}`
                          : 'Your organization will be created automatically once your professional verification is approved by an admin.'
                        }
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                members.map((member, index) => (
                  <tr
                    key={member.userId}
                    className={`border-b border-border-light/50 dark:border-border-dark/50 hover:bg-background-light/50 dark:hover:bg-background-dark/50 transition-colors ${
                      index % 2 === 0 ? 'bg-background-light/30 dark:bg-background-dark/30' : ''
                    }`}
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-primary/20 to-primary/30 rounded-full flex items-center justify-center">
                          <span className="text-primary font-semibold text-sm">
                            {member.firstName.charAt(0) || member.email.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-text_primary-light dark:text-text_primary-dark">
                              {member.firstName} {member.lastName}
                            </span>
                            {member.userAssignedRole === 'Owner' && (
                              <Crown size={16} className="text-yellow-500" />
                            )}
                          </div>
                          <div className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                            @{member.email.split('@')[0]}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <Mail size={14} className="text-text_secondary-light dark:text-text_secondary-dark" />
                        <span className="text-text_primary-light dark:text-text_primary-dark">
                          {member.email}
                        </span>
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        {getRoleIcon(member.userAssignedRole)}
                        <span className="text-text_primary-light dark:text-text_primary-dark font-medium">
                          {member.userAssignedRole}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(member.status)}`}>
                        {getStatusIcon(member.status)}
                        {member.status.charAt(0).toUpperCase() + member.status.slice(1)}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-text_secondary-light dark:text-text_secondary-dark text-sm">
                        No actions available
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invite Member Modal */}
      <InviteMemberModal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        onInvite={handleInviteMember}
      />
    </div>
  )
}
