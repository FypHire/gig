'use client'

import React, { useState, useRef, useEffect } from 'react'
import { ChevronDown, Building, User, Crown, Shield, Check } from 'lucide-react'
import { useUserStore as useUser } from '../../stores/userStore'

interface OrganizationSwitchDropdownProps {
  isSidebarCollapsed?: boolean
}

export default function OrganizationSwitchDropdown({ isSidebarCollapsed = false }: OrganizationSwitchDropdownProps) {
  const { 
    user, 
    isProfessional, 
    organizations, 
    currentOrganization, 
    switchToOrganization, 
    switchToUser, 
    switchToProfessional,
    refreshOrganizations,
    refreshUser
  } = useUser()
  
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  // Refresh organizations when component mounts (only once)
  const hasTriedRefresh = useRef(false)
  useEffect(() => {
    if (isProfessional && organizations.length === 0 && !hasTriedRefresh.current) {
      hasTriedRefresh.current = true
      refreshOrganizations()
    }
  }, [isProfessional, organizations.length])


  const handleOrganizationSwitch = async (orgId: string) => {
    await switchToOrganization(orgId)
    setIsOpen(false)
  }

  const handleUserSwitch = async () => {
    await switchToUser()
    setIsOpen(false)
  }

  const handleProfessionalSwitch = () => {
    if (user?.professionalDetails?.status === 'approved') {
      switchToProfessional()
    }
    setIsOpen(false)
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'Owner':
        return <Crown size={12} className="text-yellow-500" />
      case 'Admin':
        return <Shield size={12} className="text-blue-500" />
      default:
        return <User size={12} className="text-gray-500" />
    }
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'Owner':
        return 'text-yellow-600 dark:text-yellow-400'
      case 'Admin':
        return 'text-blue-600 dark:text-blue-400'
      default:
        return 'text-gray-600 dark:text-gray-400'
    }
  }

  // Show dropdown if user is professional OR has approved professional details
  const shouldShowDropdown = isProfessional || user?.professionalDetails?.status === 'approved'
  
  if (!shouldShowDropdown) {
    return null
  }

  // Determine the current view label
  const getCurrentViewLabel = () => {
    if (currentOrganization) {
      return currentOrganization.name
    }
    if (isProfessional && organizations.length === 0) {
      return 'Professional Account'
    }
    return 'User Account'
  }

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Dropdown Trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center gap-2 p-2 rounded-lg text-sm font-medium transition-colors ${
          isSidebarCollapsed 
            ? 'justify-center' 
            : 'justify-between'
        } ${
          currentOrganization
            ? 'bg-accent-light/10 dark:bg-accent-dark/10 text-accent-light dark:text-accent-dark hover:bg-accent-light/20 dark:hover:bg-accent-dark/20'
            : 'bg-primary text-black hover:bg-primary/90'
        }`}
        title={isSidebarCollapsed ? 'Switch Account' : undefined}
      >
        <div className="flex items-center gap-2 min-w-0">
          {isProfessional ? <Building size={16} /> : <User size={16} />}
          {!isSidebarCollapsed && (
            <span className="truncate">
              {getCurrentViewLabel()}
            </span>
          )}
        </div>
        {!isSidebarCollapsed && (
          <ChevronDown 
            size={16} 
            className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} 
          />
        )}
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div 
          className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 custom-scrollbar" 
          style={{ 
            maxHeight: '400px', 
            overflowY: 'auto', 
            overflowX: 'hidden',
            WebkitOverflowScrolling: 'touch'
          }}
        >
          {/* User Account Option - Always show when in professional mode */}
          {isProfessional && (
            <button
              onClick={handleUserSwitch}
              className={`w-full flex items-center gap-2 px-3 py-2.5 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border-b border-gray-100 dark:border-gray-700 ${
                !currentOrganization ? 'bg-blue-50 dark:bg-blue-900/20' : ''
              }`}
            >
              <User size={14} className="text-gray-500 dark:text-gray-400 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-900 dark:text-white truncate">User Account</span>
                  {!currentOrganization && (
                    <Check size={12} className="text-blue-500 flex-shrink-0" />
                  )}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Personal account view</div>
              </div>
            </button>
          )}

          {/* Professional Account Option - Show when not in professional mode */}
          {!isProfessional && user?.professionalDetails?.status === 'approved' && (
            <button
              onClick={handleProfessionalSwitch}
              className="w-full flex items-center gap-2 px-3 py-2.5 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border-b border-gray-100 dark:border-gray-700"
            >
              <Shield size={14} className="text-green-500 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="font-medium text-gray-900 dark:text-white truncate">Professional Account</div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Professional account view</div>
              </div>
            </button>
          )}

          {/* Organization Options - Only show if there are organizations */}
          {isProfessional && organizations.length > 0 && (
            <>
              {isProfessional && (
                <div className="border-t border-gray-200 dark:border-gray-600 my-1"></div>
              )}
              {organizations.map((org, index) => (
                <button
                  key={org.orgId}
                  onClick={() => handleOrganizationSwitch(org.orgId)}
                  className={`w-full flex items-center gap-2 px-3 py-2.5 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${
                    index < organizations.length - 1 ? 'border-b border-gray-100 dark:border-gray-700' : ''
                  } ${
                    currentOrganization?.orgId === org.orgId ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                  }`}
                >
                  <Building size={14} className="text-gray-500 dark:text-gray-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900 dark:text-white truncate">
                        {org.name}
                      </span>
                      {getRoleIcon(org.role)}
                      {currentOrganization?.orgId === org.orgId && (
                        <Check size={12} className="text-blue-500 flex-shrink-0" />
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs mt-0.5">
                      <span className={`${getRoleColor(org.role)}`}>
                        {org.role}
                      </span>
                      <span className="text-gray-400 dark:text-gray-500">•</span>
                      <span className="text-gray-500 dark:text-gray-400">
                        {org.status}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  )
}
