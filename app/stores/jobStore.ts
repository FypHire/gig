import { create } from 'zustand'

interface JobState {
  jobs: any[]
  socialPosts: any[]
  users: any[]
  organizations: any[]
  loading: boolean
  jobsLoading: boolean
  usersLoading: boolean
  jobsLimit: number
  postsLimit: number
  showAdvancedFilters: boolean

  setJobs: (jobs: any[]) => void
  setSocialPosts: (posts: any[]) => void
  setUsers: (users: any[]) => void
  setOrganizations: (orgs: any[]) => void
  setLoading: (v: boolean) => void
  setJobsLoading: (v: boolean) => void
  setUsersLoading: (v: boolean) => void
  setJobsLimit: (n: number) => void
  setPostsLimit: (n: number) => void
  setShowAdvancedFilters: (v: boolean) => void
  reset: () => void
}

const initialState = {
  jobs: [],
  socialPosts: [],
  users: [],
  organizations: [],
  loading: true,
  jobsLoading: false,
  usersLoading: false,
  jobsLimit: 15,
  postsLimit: 8,
  showAdvancedFilters: false,
}

export const useJobStore = create<JobState>((set) => ({
  ...initialState,

  setJobs: (jobs) => set({ jobs }),
  setSocialPosts: (posts) => set({ socialPosts: posts }),
  setUsers: (users) => set({ users }),
  setOrganizations: (orgs) => set({ organizations: orgs }),
  setLoading: (v) => set({ loading: v }),
  setJobsLoading: (v) => set({ jobsLoading: v }),
  setUsersLoading: (v) => set({ usersLoading: v }),
  setJobsLimit: (n) => set({ jobsLimit: n }),
  setPostsLimit: (n) => set({ postsLimit: n }),
  setShowAdvancedFilters: (v) => set({ showAdvancedFilters: v }),
  reset: () => set(initialState),
}))
