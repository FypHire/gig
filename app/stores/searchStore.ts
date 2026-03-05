import { create } from 'zustand'

interface SemanticSearchParams {
  query: string
  skills?: string[]
  location?: string
  jobType?: string
}

interface PostTypeFilters {
  jobs: boolean
  gigs: boolean
  posts: boolean
}

interface SearchedUser {
  _id: string
  name: string
  email: string
  profilePicture?: string
  isProfessional?: boolean
}

interface SearchState {
  // JobFeed search/filter
  searchQuery: string
  filter: string
  postTypeFilters: PostTypeFilters
  timeFilter: string
  isSemanticSearch: boolean
  semanticSearchParams: SemanticSearchParams | null
  semanticLoading: boolean
  isSearchFocused: boolean

  // Chats user search
  userSearchQuery: string
  searchedUsers: SearchedUser[]
  searchingUsers: boolean
  showUserSearch: boolean

  // Actions
  setSearchQuery: (q: string) => void
  setFilter: (f: string) => void
  setPostTypeFilters: (filters: Partial<PostTypeFilters>) => void
  setTimeFilter: (f: string) => void
  setIsSemanticSearch: (v: boolean) => void
  setSemanticSearchParams: (params: SemanticSearchParams | null) => void
  setSemanticLoading: (v: boolean) => void
  setIsSearchFocused: (v: boolean) => void
  clearSearch: () => void

  setUserSearchQuery: (q: string) => void
  setSearchedUsers: (users: SearchedUser[]) => void
  setSearchingUsers: (v: boolean) => void
  setShowUserSearch: (v: boolean) => void
  clearUserSearch: () => void
}

export const useSearchStore = create<SearchState>((set) => ({
  searchQuery: '',
  filter: 'all',
  postTypeFilters: { jobs: true, gigs: true, posts: true },
  timeFilter: 'all',
  isSemanticSearch: false,
  semanticSearchParams: null,
  semanticLoading: false,
  isSearchFocused: false,

  userSearchQuery: '',
  searchedUsers: [],
  searchingUsers: false,
  showUserSearch: false,

  setSearchQuery: (q) => set({ searchQuery: q }),
  setFilter: (f) => set({ filter: f }),
  setPostTypeFilters: (filters) =>
    set((state) => ({ postTypeFilters: { ...state.postTypeFilters, ...filters } })),
  setTimeFilter: (f) => set({ timeFilter: f }),
  setIsSemanticSearch: (v) => set({ isSemanticSearch: v }),
  setSemanticSearchParams: (params) => set({ semanticSearchParams: params }),
  setSemanticLoading: (v) => set({ semanticLoading: v }),
  setIsSearchFocused: (v) => set({ isSearchFocused: v }),
  clearSearch: () =>
    set({
      searchQuery: '',
      filter: 'all',
      postTypeFilters: { jobs: true, gigs: true, posts: true },
      timeFilter: 'all',
      isSemanticSearch: false,
      semanticSearchParams: null,
    }),

  setUserSearchQuery: (q) => set({ userSearchQuery: q }),
  setSearchedUsers: (users) => set({ searchedUsers: users }),
  setSearchingUsers: (v) => set({ searchingUsers: v }),
  setShowUserSearch: (v) => set({ showUserSearch: v }),
  clearUserSearch: () =>
    set({ userSearchQuery: '', searchedUsers: [], searchingUsers: false, showUserSearch: false }),
}))
