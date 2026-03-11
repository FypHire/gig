'use client'

import React, { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, Loader2, AlertCircle, LogIn, Building, Globe, MapPin, Briefcase, Users, Calendar, FileText, MessageSquare, Package, ExternalLink, CheckCircle, Mail } from 'lucide-react'
import { useAuthInfo, useLogoutFunction } from '@propelauth/react'
import { useUserStore } from '../../stores/userStore'
import Navigation from '../../dashboard/components/Navigation'
import CompanyProfile from '../../dashboard/components/orgProfile'
import PublicViewSignupModal from '../../components/PublicViewSignupModal'

type PublicTabType = 'about' | 'posts' | 'products'

export default function OrgPage() {
  const params = useParams()
  const router = useRouter()
  const slug = params.slug as string
  const authInfo = useAuthInfo()
  const logout = useLogoutFunction()
  const { user: currentUser, currentOrganization, setCurrentOrganization, organizations } = useUserStore()

  const [orgData, setOrgData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [authTimeout, setAuthTimeout] = useState(false)
  const [showSignupModal, setShowSignupModal] = useState(false)
  const [scrollThreshold] = useState(600)
  const [isAdmin, setIsAdmin] = useState(false)
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('theme')
      return savedTheme === 'dark' || savedTheme === null
    }
    return true
  })
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  
  // Public view state
  const [publicActiveTab, setPublicActiveTab] = useState<PublicTabType>('about')
  const [publicPosts, setPublicPosts] = useState<any[]>([])
  const [publicProducts, setPublicProducts] = useState<any[]>([])
  const [loadingPosts, setLoadingPosts] = useState(false)
  const [loadingProducts, setLoadingProducts] = useState(false)

  // Toggle dark mode
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }, [isDarkMode])

  // Auth timeout
  useEffect(() => {
    const timer = setTimeout(() => {
      if (authInfo.loading) {
        setAuthTimeout(true)
      }
    }, 3000)
    return () => clearTimeout(timer)
  }, [authInfo.loading])

  const isAuthReady = authTimeout || !authInfo.loading
  const isLoggedIn = isAuthReady && authInfo && 'isLoggedIn' in authInfo && authInfo.isLoggedIn

  // Check admin status
  useEffect(() => {
    if (!authInfo.loading && ('isLoggedIn' in authInfo && authInfo.isLoggedIn) && 'user' in authInfo && authInfo.user?.email) {
      const adminEmails = ['j.karthikeya2004@gmail.com', 'vishalengineer14@gmail.com']
      setIsAdmin(adminEmails.includes(authInfo.user.email.toLowerCase()))
    }
  }, [authInfo])

  // Fetch organization data by slug
  useEffect(() => {
    const fetchOrg = async () => {
      if (!slug) {
        setError('Organization not found')
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        const response = await fetch(`/api/organizations/slug/${slug}`)
        const data = await response.json()

        if (!response.ok) {
          setError(data.error || 'Organization not found')
          setLoading(false)
          return
        }

        if (data.success && data.organization) {
          setOrgData(data.organization)
          
          // If logged in and this is user's organization, set it as current
          if (isLoggedIn && currentUser) {
            const userOrg = organizations.find(o => o.orgId === data.organization.organizationId)
            if (userOrg && (!currentOrganization || currentOrganization.orgId !== userOrg.orgId)) {
              setCurrentOrganization(userOrg)
            }
          }
        } else {
          setError('Organization not found')
        }
      } catch (err) {
        console.error('Error fetching organization:', err)
        setError('Failed to load organization')
      } finally {
        setLoading(false)
      }
    }

    if (isAuthReady) {
      fetchOrg()
    }
  }, [slug, isAuthReady, isLoggedIn, currentUser, organizations])

  // Timeout-based signup modal for public view (show after 8 seconds)
  useEffect(() => {
    if (isLoggedIn || loading) return

    const timer = setTimeout(() => {
      if (!showSignupModal) {
        setShowSignupModal(true)
      }
    }, 8000) // 8 seconds

    return () => clearTimeout(timer)
  }, [isLoggedIn, loading, showSignupModal])

  // Scroll detection for public view
  useEffect(() => {
    if (isLoggedIn) return

    const handleScroll = () => {
      if (window.scrollY > scrollThreshold && !showSignupModal) {
        setShowSignupModal(true)
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [isLoggedIn, scrollThreshold, showSignupModal])

  // Fetch posts for public view
  useEffect(() => {
    const fetchPosts = async () => {
      if (!orgData || isLoggedIn || publicActiveTab !== 'posts') return
      
      try {
        setLoadingPosts(true)
        const response = await fetch(`/api/organizations/${orgData.organizationId}/posts`)
        if (response.ok) {
          const data = await response.json()
          if (data.success) {
            setPublicPosts(data.posts || [])
          }
        }
      } catch (error) {
        console.error('Error fetching posts:', error)
      } finally {
        setLoadingPosts(false)
      }
    }

    fetchPosts()
  }, [orgData, isLoggedIn, publicActiveTab])

  // Fetch products for public view
  useEffect(() => {
    const fetchProducts = async () => {
      if (!orgData || isLoggedIn || publicActiveTab !== 'products') return
      
      try {
        setLoadingProducts(true)
        const response = await fetch(`/api/organizations/${orgData.organizationId}/products`)
        if (response.ok) {
          const data = await response.json()
          if (data.success) {
            setPublicProducts(data.products || [])
          }
        }
      } catch (error) {
        console.error('Error fetching products:', error)
      } finally {
        setLoadingProducts(false)
      }
    }

    fetchProducts()
  }, [orgData, isLoggedIn, publicActiveTab])

  // Handler functions
  const handleTabChange = (tab: string) => {
    router.push(`/dashboard?tab=${tab}`)
  }

  const handleOpenVerification = () => {
    router.push('/dashboard')
    setTimeout(() => {
      window.dispatchEvent(new Event('openProfessionalVerification'))
    }, 100)
  }

  const handleViewUser = (userId: string) => {
    fetch(`/api/users/${userId}/public`)
      .then(res => res.json())
      .then(data => {
        if (data.user && (data.user.username || data.user.email)) {
          const targetUsername = data.user.username || data.user.email.split('@')[0]
          router.push(`/profile/${targetUsername}`)
        }
      })
      .catch(err => console.error('Error fetching user for navigation:', err))
  }

  const handleLogout = async () => {
    try {
      await logout(true)
      router.push('/')
    } catch (error) {
      console.error('Error logging out:', error)
    }
  }

  // Loading state
  if (loading || (authInfo.loading && !authTimeout)) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center">
        <div className="text-center">
          <Loader2 size={48} className="animate-spin text-primary mx-auto mb-4" />
          <p className="text-text_secondary-light dark:text-text_secondary-dark">
            Loading organization...
          </p>
        </div>
      </div>
    )
  }

  // Error state
  if (error || !orgData) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle size={32} className="text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">
            Organization Not Found
          </h2>
          <p className="text-text_secondary-light dark:text-text_secondary-dark mb-6">
            {error || 'This organization does not exist or has been removed.'}
          </p>
          <button
            onClick={() => router.push('/')}
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-black rounded-lg hover:bg-primary/90 transition-all duration-200 font-semibold shadow-lg shadow-primary/20"
          >
            <ArrowLeft size={18} />
            Go to Home
          </button>
        </div>
      </div>
    )
  }

  // Check if current user owns this organization
  const isOwner = isLoggedIn && currentUser && (
    orgData.ownerId?._id === currentUser._id || 
    organizations.some(o => o.orgId === orgData.organizationId)
  )

  // PUBLIC VIEW (not logged in)
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark">
        <PublicViewSignupModal
          isOpen={showSignupModal}
          onClose={() => setShowSignupModal(false)}
          profileName={orgData.name}
          returnUrl={`/org/${slug}`}
        />

        <header className="fixed top-0 left-0 right-0 z-50 bg-surface-light/80 dark:bg-surface-dark/80 backdrop-blur-lg border-b border-border-light dark:border-border-dark">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src="/assets/fyphirelightmode.png" alt="Fyphire" className="h-8 w-auto dark:hidden" />
              <img src="/assets/fyphiredarkmode.png" alt="Fyphire" className="h-8 w-auto hidden dark:block" />
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.push('/')}
                className="px-4 py-2 text-sm font-medium text-text_primary-light dark:text-text_primary-dark hover:bg-background-light dark:hover:bg-background-dark rounded-lg transition-colors"
              >
                Sign In
              </button>
              <button
                onClick={() => router.push('/')}
                className="px-4 py-2 text-sm font-medium bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors shadow-md shadow-primary/20"
              >
                Join Now
              </button>
            </div>
          </div>
        </header>

        <div className="pt-20 pb-24">
          <div className="max-w-4xl mx-auto px-4">
            {/* Banner */}
            <div className="h-48 md:h-64 bg-gradient-to-br from-primary/30 via-accent/20 to-primary/40 rounded-t-xl overflow-hidden relative">
              {orgData.bannerImage ? (
                <img src={orgData.bannerImage} alt="Banner" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-slate-800 via-slate-700 to-slate-900" />
              )}
            </div>

            {/* Profile section */}
            <div className="bg-surface-light dark:bg-surface-dark rounded-b-xl border-x border-b border-border-light/50 dark:border-border-dark/50">
              {/* Header with profile pic and name */}
              <div className="px-4 md:px-6 relative">
                {/* Profile Picture */}
                <div className="absolute -top-16">
                  <div className="w-28 h-28 md:w-32 md:h-32 rounded-full border-4 border-surface-light dark:border-surface-dark overflow-hidden bg-gradient-to-br from-primary to-accent shadow-2xl relative">
                    {orgData.profilePicture ? (
                      <img src={orgData.profilePicture} alt={orgData.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white text-3xl font-bold bg-slate-800">
                        {orgData.name?.charAt(0).toUpperCase()}
                      </div>
                    )}
                    {/* Verified badge */}
                    <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center border-2 border-surface-light dark:border-surface-dark">
                      <CheckCircle size={18} className="text-white" />
                    </div>
                  </div>
                </div>

                {/* Name and badges */}
                <div className="pt-20 pb-4">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <h1 className="text-2xl md:text-3xl font-bold text-text_primary-light dark:text-text_primary-dark">
                      {orgData.name}
                    </h1>
                    <span className="px-2.5 py-0.5 bg-green-500/20 text-green-500 text-xs font-semibold rounded-full border border-green-500/30">
                      Verified
                    </span>
                    <span className="px-2.5 py-0.5 bg-primary/20 text-primary text-xs font-semibold rounded-full border border-primary/30">
                      Organization
                    </span>
                  </div>

                  {/* Website and meta info */}
                  <div className="flex flex-wrap items-center gap-4 mb-4">
                    {orgData.website && (
                      <a
                        href={orgData.website.startsWith('http') ? orgData.website : `https://${orgData.website}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-sm text-primary hover:underline"
                      >
                        <Globe size={15} />
                        <span>{orgData.website.replace('https://', '').replace('http://', '')}</span>
                        <ExternalLink size={12} />
                      </a>
                    )}
                    {orgData.location && (
                      <div className="flex items-center gap-1.5 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                        <MapPin size={15} className="text-primary" />
                        <span>{orgData.location}</span>
                      </div>
                    )}
                    {orgData.industry && (
                      <div className="flex items-center gap-1.5 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                        <Briefcase size={15} className="text-primary" />
                        <span>{orgData.industry}</span>
                      </div>
                    )}
                    {orgData.companySize && (
                      <div className="flex items-center gap-1.5 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                        <Users size={15} className="text-primary" />
                        <span>{orgData.companySize} employees</span>
                      </div>
                    )}
                    {orgData.foundedYear && (
                      <div className="flex items-center gap-1.5 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                        <Calendar size={15} className="text-primary" />
                        <span>Founded {orgData.foundedYear}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div className="border-b border-border-light/50 dark:border-border-dark/50 bg-background-light/50 dark:bg-background-dark/50 px-4 md:px-6">
                <div className="flex gap-1">
                  {[
                    { id: 'about' as PublicTabType, label: 'About', icon: FileText },
                    { id: 'posts' as PublicTabType, label: 'Posts', icon: MessageSquare },
                    { id: 'products' as PublicTabType, label: 'Products', icon: Package }
                  ].map((tab) => {
                    const Icon = tab.icon
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setPublicActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition-all duration-200 relative ${
                          publicActiveTab === tab.id
                            ? 'text-primary'
                            : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark'
                        }`}
                      >
                        <Icon size={16} />
                        <span>{tab.label}</span>
                        {publicActiveTab === tab.id && (
                          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"></div>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Tab Content */}
              <div className="px-4 md:px-6 py-6">
                {/* About Tab */}
                {publicActiveTab === 'about' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-3">About</h3>
                      <p className="text-text_secondary-light dark:text-text_secondary-dark leading-relaxed whitespace-pre-wrap">
                        {orgData.about || 'No description available for this organization.'}
                      </p>
                    </div>

                    {/* Info Grid */}
                    {(orgData.website || orgData.email || orgData.location || orgData.industry || orgData.companySize || orgData.foundedYear) && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-border-light/50 dark:border-border-dark/50">
                        {orgData.website && (
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                              <Globe size={20} className="text-primary" />
                            </div>
                            <div>
                              <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Website</p>
                              <a 
                                href={orgData.website.startsWith('http') ? orgData.website : `https://${orgData.website}`}
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-primary hover:underline font-medium"
                              >
                                {orgData.website.replace('https://', '').replace('http://', '')}
                              </a>
                            </div>
                          </div>
                        )}

                        {orgData.email && (
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                              <Mail size={20} className="text-primary" />
                            </div>
                            <div>
                              <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Email</p>
                              <p className="text-text_primary-light dark:text-text_primary-dark font-medium">{orgData.email}</p>
                            </div>
                          </div>
                        )}

                        {orgData.location && (
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                              <MapPin size={20} className="text-primary" />
                            </div>
                            <div>
                              <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Location</p>
                              <p className="text-text_primary-light dark:text-text_primary-dark font-medium">{orgData.location}</p>
                            </div>
                          </div>
                        )}

                        {orgData.industry && (
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                              <Briefcase size={20} className="text-primary" />
                            </div>
                            <div>
                              <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Industry</p>
                              <p className="text-text_primary-light dark:text-text_primary-dark font-medium">{orgData.industry}</p>
                            </div>
                          </div>
                        )}

                        {orgData.companySize && (
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                              <Users size={20} className="text-primary" />
                            </div>
                            <div>
                              <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Company Size</p>
                              <p className="text-text_primary-light dark:text-text_primary-dark font-medium">{orgData.companySize}</p>
                            </div>
                          </div>
                        )}

                        {orgData.foundedYear && (
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                              <Calendar size={20} className="text-primary" />
                            </div>
                            <div>
                              <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Founded</p>
                              <p className="text-text_primary-light dark:text-text_primary-dark font-medium">{orgData.foundedYear}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Posts Tab */}
                {publicActiveTab === 'posts' && (
                  <div className="space-y-4">
                    {loadingPosts ? (
                      <div className="flex items-center justify-center py-12">
                        <Loader2 size={24} className="animate-spin text-primary" />
                      </div>
                    ) : publicPosts.length > 0 ? (
                      <div className="space-y-4">
                        {publicPosts.map((post) => (
                          <div
                            key={post._id}
                            className="bg-background-light dark:bg-background-dark rounded-xl border border-border-light/50 dark:border-border-dark/50 p-6"
                          >
                            <div className="flex items-start gap-4">
                              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0 overflow-hidden">
                                {orgData.profilePicture ? (
                                  <img src={orgData.profilePicture} alt={orgData.name} className="w-full h-full object-cover" />
                                ) : (
                                  <span className="text-white font-bold text-lg">{orgData.name?.charAt(0)}</span>
                                )}
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <h3 className="font-semibold text-text_primary-light dark:text-text_primary-dark">{orgData.name}</h3>
                                  <span className="text-text_secondary-light dark:text-text_secondary-dark text-sm">
                                    • {new Date(post.createdAt).toLocaleDateString()}
                                  </span>
                                </div>
                                <p className="text-text_primary-light dark:text-text_primary-dark whitespace-pre-wrap">{post.content}</p>
                                {post.images && post.images.length > 0 && (
                                  <div className="grid grid-cols-2 gap-2 mt-4">
                                    {post.images.map((img: string, idx: number) => (
                                      <img key={idx} src={img} alt={`Post image ${idx + 1}`} className="rounded-lg w-full h-48 object-cover" />
                                    ))}
                                  </div>
                                )}
                                {post.hashtags && post.hashtags.length > 0 && (
                                  <div className="flex flex-wrap gap-2 mt-4">
                                    {post.hashtags.map((tag: string, idx: number) => (
                                      <span key={idx} className="text-primary text-sm">#{tag}</span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="bg-background-light dark:bg-background-dark rounded-xl border border-border-light/50 dark:border-border-dark/50 p-12 text-center">
                        <MessageSquare size={48} className="mx-auto mb-4 text-text_secondary-light dark:text-text_secondary-dark opacity-50" />
                        <p className="text-text_secondary-light dark:text-text_secondary-dark">No posts yet from this organization</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Products Tab */}
                {publicActiveTab === 'products' && (
                  <div className="space-y-4">
                    {loadingProducts ? (
                      <div className="flex items-center justify-center py-12">
                        <Loader2 size={24} className="animate-spin text-primary" />
                      </div>
                    ) : publicProducts.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {publicProducts.map((product) => (
                          <div
                            key={product._id}
                            className="bg-background-light dark:bg-background-dark rounded-xl border border-border-light/50 dark:border-border-dark/50 overflow-hidden hover:shadow-xl transition-shadow"
                          >
                            {product.images && product.images.length > 0 ? (
                              <img 
                                src={product.images[0]} 
                                alt={product.name} 
                                className="w-full h-48 object-cover"
                              />
                            ) : (
                              <div className="w-full h-48 bg-primary/10 flex items-center justify-center">
                                <Package size={48} className="text-primary/50" />
                              </div>
                            )}
                            <div className="p-4">
                              <h3 className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark mb-2">{product.name}</h3>
                              <p className="text-text_secondary-light dark:text-text_secondary-dark text-sm mb-4 line-clamp-2">
                                {product.description}
                              </p>
                              {product.price && (
                                <p className="text-primary font-bold text-lg mb-4">
                                  {product.currency || 'USD'} {product.price}
                                </p>
                              )}
                              {product.website && (
                                <a
                                  href={product.website}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-primary hover:text-primary/80 text-sm font-medium inline-flex items-center gap-1"
                                >
                                  Learn More <ExternalLink size={12} />
                                </a>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="bg-background-light dark:bg-background-dark rounded-xl border border-border-light/50 dark:border-border-dark/50 p-12 text-center">
                        <Package size={48} className="mx-auto mb-4 text-text_secondary-light dark:text-text_secondary-dark opacity-50" />
                        <p className="text-text_secondary-light dark:text-text_secondary-dark">No products listed yet</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-surface-light dark:bg-surface-dark border-t border-border-light dark:border-border-dark shadow-2xl p-4">
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="font-semibold text-text_primary-light dark:text-text_primary-dark">
                Interested in {orgData.name}?
              </p>
              <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                Join FypHire to see more and connect
              </p>
            </div>
            <button
              onClick={() => router.push('/')}
              className="flex items-center gap-2 px-6 py-3 bg-primary text-black rounded-lg hover:bg-primary/90 transition-all duration-200 font-semibold shadow-lg shadow-primary/20"
            >
              <LogIn size={18} />
              Sign Up Free
            </button>
          </div>
        </div>
      </div>
    )
  }

  // LOGGED IN VIEW - Use the same CompanyProfile component as dashboard
  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      <Navigation
        activeTab="company"
        setActiveTab={handleTabChange}
        userEmail={currentUser?.email}
        onLogout={handleLogout}
        isDarkMode={isDarkMode}
        setIsDarkMode={setIsDarkMode}
        isSidebarCollapsed={isSidebarCollapsed}
        setIsSidebarCollapsed={setIsSidebarCollapsed}
        onOpenVerification={handleOpenVerification}
        isAdmin={isAdmin}
        onViewUser={handleViewUser}
      />

      <div className={`transition-all duration-300 ${isSidebarCollapsed ? 'lg:ml-16' : 'lg:ml-60'}`}>
        <CompanyProfile />
      </div>
    </div>
  )
}
