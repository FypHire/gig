'use client'

import React, { useState, useRef, useEffect } from 'react'
import { ChevronDown, Building, User, Crown, Shield, Check } from 'lucide-react'
import { useUser } from '../../contexts/UserContext'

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
    refreshOrganizations 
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

  // Refresh organizations when component mounts
  useEffect(() => {
    if (isProfessional && organizations.length === 0) {
      refreshOrganizations()
    }
  }, [isProfessional, organizations.length, refreshOrganizations])

  // Debug logging
  useEffect(() => {
    console.log('OrganizationSwitchDropdown - organizations:', organizations)
    console.log('OrganizationSwitchDropdown - currentOrganization:', currentOrganization)
    console.log('OrganizationSwitchDropdown - organizations count:', organizations.length)
    if (organizations.length > 0) {
      console.log('OrganizationSwitchDropdown - organization names:', organizations.map(org => org.name))
    }
  }, [organizations, currentOrganization])

  const handleOrganizationSwitch = async (orgId: string) => {
    await switchToOrganization(orgId)
    setIsOpen(false)
  }

  const handleUserSwitch = () => {
    switchToUser()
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

  if (!isProfessional || organizations.length === 0) {
    return null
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
        title={isSidebarCollapsed ? 'Switch Organization' : undefined}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Building size={16} />
          {!isSidebarCollapsed && (
            <span className="truncate">
              {currentOrganization?.name || 'Select Organization'}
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
        <div className="absolute bottom-full left-0 right-0 mb-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 h-16 overflow-y-auto custom-scrollbar relative">
          {/* User Account Option */}
          <button
            onClick={handleUserSwitch}
            className="w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border-b border-gray-100 dark:border-gray-600 h-16"
          >
            <User size={14} className="text-gray-500" />
            <div className="flex-1 min-w-0">
              <div className="font-medium text-gray-900 dark:text-white">Switch to User</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Personal account view</div>
            </div>
          </button>

          {/* Organization Options */}
          {organizations.map((org) => (
            <button
              key={org.orgId}
              onClick={() => handleOrganizationSwitch(org.orgId)}
              className={`w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors h-16 ${
                currentOrganization?.orgId === org.orgId ? 'bg-blue-50 dark:bg-blue-900/20' : ''
              }`}
            >
              <Building size={14} className="text-gray-500" />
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
                <div className="flex items-center gap-2 text-sm">
                  <span className={`${getRoleColor(org.role)}`}>
                    {org.role}
                  </span>
                  <span className="text-gray-400">•</span>
                  <span className="text-gray-500 dark:text-gray-400">
                    {org.status}
                  </span>
                </div>
              </div>
            </button>
          ))}

          {/* Professional Account Option (if not already in professional mode) */}
          {!isProfessional && user?.professionalDetails?.status === 'approved' && (
            <button
              onClick={handleProfessionalSwitch}
              className="w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border-t border-gray-100 dark:border-gray-600 h-16"
            >
              <Shield size={14} className="text-green-500" />
              <div className="flex-1 min-w-0">
                <div className="font-medium text-gray-900 dark:text-white">Switch to Professional</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Professional account view</div>
              </div>
            </button>
          )}
          
          {/* Scroll indicators */}
          <div className="absolute top-0 left-0 right-0 h-3 bg-gradient-to-b from-white dark:from-gray-800 to-transparent pointer-events-none rounded-t-lg"></div>
          <div className="absolute bottom-0 left-0 right-0 h-3 bg-gradient-to-t from-white dark:from-gray-800 to-transparent pointer-events-none rounded-b-lg"></div>
        </div>
      )}
    </div>
  )
}
