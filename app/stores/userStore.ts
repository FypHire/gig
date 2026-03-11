import { create } from 'zustand'
import { User, ProfessionalDetails, UserRole, Organization } from '../types/user'
import { userApi, ApiError } from '../utils/api'

interface UserState {
  // Data
  user: User | null
  loading: boolean
  organizations: Organization[]
  currentOrganization: Organization | null

  // Derived (computed from user)
  userRole: UserRole
  isProfessional: boolean
  isAdmin: boolean
  professionalDetails: ProfessionalDetails | null

  // Internal flags (replace useRef)
  _isRefreshingOrgs: boolean
  _hasLoadedOrgs: boolean

  // Internal setters — called only by UserStoreInitializer
  _setAuthUser: (authUser: { userId: string; email: string } | null) => Promise<void>
  _setLoading: (loading: boolean) => void
  _resetOnLogout: () => void

  // Public actions — same API as useUser()
  switchToProfessional: (professionalDetails?: ProfessionalDetails) => Promise<void>
  switchToUser: () => Promise<void>
  switchToOrganization: (orgId: string) => Promise<void>
  updateUser: (updates: Partial<User>) => Promise<void>
  refreshUser: () => Promise<void>
  refreshOrganizations: () => Promise<void>
}

function deriveFromUser(user: User | null) {
  return {
    userRole: (user?.isProfessional ? 'professional' : 'user') as UserRole,
    isProfessional: user?.isProfessional ?? false,
    isAdmin: false,
    professionalDetails: user?.professionalDetails ?? null,
  }
}

export const useUserStore = create<UserState>((set, get) => ({
  user: null,
  loading: true,
  organizations: [],
  currentOrganization: null,
  userRole: 'user',
  isProfessional: false,
  isAdmin: false,
  professionalDetails: null,
  _isRefreshingOrgs: false,
  _hasLoadedOrgs: false,

  _setLoading: (loading) => set({ loading }),

  _resetOnLogout: () =>
    set({
      user: null,
      loading: false,
      organizations: [],
      currentOrganization: null,
      userRole: 'user',
      isProfessional: false,
      isAdmin: false,
      professionalDetails: null,
      _hasLoadedOrgs: false,
    }),

  _setAuthUser: async (authUser) => {
    if (!authUser) {
      get()._resetOnLogout()
      return
    }

    set({ loading: true })
    try {
      let fetchedUser: User
      try {
        const { user: existingUser } = await userApi.getUserByEmail(authUser.email)
        const savedAccountType = localStorage.getItem(`accountType_${existingUser.email}`)
        const shouldBeProfessional =
          savedAccountType === 'professional'
            ? true
            : savedAccountType === 'user'
            ? false
            : existingUser.isProfessional

        fetchedUser = { ...existingUser, isProfessional: shouldBeProfessional }
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          const newUser = await userApi.createUser({
            authId: authUser.userId,
            name: authUser.email.split('@')[0],
            email: authUser.email,
            bio: 'Welcome to the platform!',
            isProfessional: false,
          })
          fetchedUser = newUser.user
        } else {
          throw error
        }
      }

      set({ user: fetchedUser, _hasLoadedOrgs: false, ...deriveFromUser(fetchedUser) })
      await get().refreshOrganizations()
    } catch (error) {
      console.error('Error loading user:', error)
      const fallback: User = {
        _id: authUser.userId,
        authId: authUser.userId,
        name: authUser.email.split('@')[0],
        email: authUser.email,
        bio: 'Welcome to the platform!',
        isProfessional: false,
        createdAt: new Date().toISOString(),
        syncedUsers: [],
      }
      set({ user: fallback, ...deriveFromUser(fallback) })
    } finally {
      set({ loading: false })
    }
  },

  switchToProfessional: async (professionalDetails) => {
    const { user } = get()
    if (!user) return
    try {
      localStorage.setItem(`accountType_${user.email}`, 'professional')

      if (user.professionalDetails?.status === 'approved') {
        const updated = { ...user, isProfessional: true }
        set({ user: updated, ...deriveFromUser(updated) })
        return
      }

      if (professionalDetails) {
        const updatedUser = await userApi.updateUser(user._id, {
          professionalDetails: {
            ...professionalDetails,
            status: 'pending',
            submittedAt: new Date().toISOString(),
          },
        })
        set({ user: updatedUser.user, ...deriveFromUser(updatedUser.user) })
      } else {
        const updated = { ...user, isProfessional: true }
        set({ user: updated, ...deriveFromUser(updated) })
      }
    } catch (error) {
      console.error('Error switching to professional account:', error)
    }
  },

  switchToUser: async () => {
    const { user } = get()
    if (!user) return
    if (user.email) localStorage.removeItem(`currentOrg_${user.email}`)
    localStorage.setItem(`accountType_${user.email}`, 'user')

    set({ currentOrganization: null })

    try {
      const { user: refreshedUser } = await userApi.getUserById(user._id)
      const updated = { ...refreshedUser, isProfessional: false }
      set({ user: updated, ...deriveFromUser(updated) })
    } catch {
      const updated = { ...user, isProfessional: false }
      set({ user: updated, ...deriveFromUser(updated) })
    }
  },

  switchToOrganization: async (orgId) => {
    const { organizations, user } = get()
    const org = organizations.find((o) => o.orgId === orgId)
    if (org) {
      set({ currentOrganization: org })
      if (user) localStorage.setItem(`currentOrg_${user.email}`, orgId)
    }
  },

  updateUser: async (updates) => {
    const { user } = get()
    if (!user) return
    try {
      const updatedUser = await userApi.updateUser(user._id, updates)
      set({ user: updatedUser.user, ...deriveFromUser(updatedUser.user) })
    } catch {
      const updated = { ...user, ...updates }
      set({ user: updated, ...deriveFromUser(updated) })
    }
  },

  refreshUser: async () => {
    const { user } = get()
    if (!user) return
    try {
      const { user: refreshedUser } = await userApi.getUserById(user._id)
      set({ user: refreshedUser, ...deriveFromUser(refreshedUser) })
    } catch (error) {
      console.error('Error refreshing user:', error)
    }
  },

  refreshOrganizations: async () => {
    const { user, _isRefreshingOrgs } = get()
    if (!user || _isRefreshingOrgs) return

    set({ _isRefreshingOrgs: true })
    try {
      const response = await fetch(`/api/organizations/user-orgs?userId=${user._id}`)
      if (response.ok) {
        const data = await response.json()
        const orgs: Organization[] = data.organizations || []
        set((state) => {
          const savedOrgId = localStorage.getItem(`currentOrg_${user.email}`)
          const savedOrg = savedOrgId ? orgs.find((o) => o.orgId === savedOrgId) : null
          
          // If we already have a currentOrganization, find the updated version with slug from the new data
          let currentOrg: Organization | null = null
          if (state.currentOrganization) {
            // Find the same org in the fresh data (which includes slug from MongoDB)
            const updatedOrg = orgs.find((o) => o.orgId === state.currentOrganization?.orgId)
            currentOrg = updatedOrg ?? state.currentOrganization
          } else {
            currentOrg = savedOrg ?? (orgs.length ? orgs.find((o) => o.isOwner) ?? orgs[0] : null)
          }
          
          return { organizations: orgs, currentOrganization: currentOrg, _hasLoadedOrgs: true }
        })
      }
    } catch (error) {
      console.error('Error refreshing organizations:', error)
    } finally {
      set({ _isRefreshingOrgs: false })
    }
  },
}))
