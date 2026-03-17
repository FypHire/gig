import { create } from 'zustand'

interface DashboardState {
  activeTab: string
  selectedJob: any | null
  selectedPostId: string | null
  viewingUserId: string | undefined
  profilePopupUserId: string | null
  profilePopupOrgId: string | null
  previousTab: string | null
  showOnboarding: boolean
  showVerificationPage: boolean

  setActiveTab: (tab: string) => void
  setSelectedJob: (job: any | null) => void
  setSelectedPostId: (id: string | null) => void
  setViewingUserId: (id: string | undefined) => void
  setProfilePopupUserId: (id: string | null) => void
  setProfilePopupOrgId: (id: string | null) => void
  setPreviousTab: (tab: string | null) => void
  setShowOnboarding: (show: boolean) => void
  setShowVerificationPage: (show: boolean) => void
}

export const useDashboardStore = create<DashboardState>((set) => ({
  activeTab: 'feed',
  selectedJob: null,
  selectedPostId: null,
  viewingUserId: undefined,
  profilePopupUserId: null,
  profilePopupOrgId: null,
  previousTab: null,
  showOnboarding: false,
  showVerificationPage: false,

  setActiveTab: (tab) => set({ activeTab: tab }),
  setSelectedJob: (job) => set({ selectedJob: job }),
  setSelectedPostId: (id) => set({ selectedPostId: id }),
  setViewingUserId: (id) => set({ viewingUserId: id }),
  setProfilePopupUserId: (id) => set({ profilePopupUserId: id }),
  setProfilePopupOrgId: (id) => set({ profilePopupOrgId: id }),
  setPreviousTab: (tab) => set({ previousTab: tab }),
  setShowOnboarding: (show) => set({ showOnboarding: show }),
  setShowVerificationPage: (show) => set({ showVerificationPage: show }),
}))
