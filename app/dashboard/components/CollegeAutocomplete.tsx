'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Search, Building2 } from 'lucide-react'
import { collegeService, College } from '@/app/services/collegeService'

interface CollegeAutocompleteProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
}

export default function CollegeAutocomplete({ 
  value, 
  onChange, 
  placeholder = "Search for your college...",
  className = ""
}: CollegeAutocompleteProps) {
  const [searchTerm, setSearchTerm] = useState(value)
  const [suggestions, setSuggestions] = useState<College[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [loading, setLoading] = useState(false)
  const wrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setSearchTerm(value)
  }, [value])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowSuggestions(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (searchTerm.length < 2) {
        setSuggestions([])
        return
      }

      setLoading(true)
      const response = await collegeService.getColleges({
        search: searchTerm,
        limit: 10
      })

      if (response.success) {
        setSuggestions(response.data)
      }
      setLoading(false)
    }

    const debounce = setTimeout(fetchSuggestions, 300)
    return () => clearTimeout(debounce)
  }, [searchTerm])

  const handleSelect = (college: College) => {
    onChange(college.name)
    setSearchTerm(college.name)
    setShowSuggestions(false)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    setSearchTerm(newValue)
    onChange(newValue)
    setShowSuggestions(true)
  }

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <div className="relative">
        <Search 
          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text_secondary-light dark:text-text_secondary-dark" 
          size={18} 
        />
        <input
          type="text"
          value={searchTerm}
          onChange={handleInputChange}
          onFocus={() => setShowSuggestions(true)}
          placeholder={placeholder}
          className="w-full pl-10 pr-4 py-2 bg-background-light dark:bg-background-dark border-2 border-border-light/50 dark:border-border-dark/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark text-sm"
        />
      </div>

      {showSuggestions && (searchTerm.length >= 2) && (
        <div className="absolute z-50 w-full mt-2 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg shadow-xl max-h-64 overflow-y-auto">
          {loading ? (
            <div className="p-4 text-center text-text_secondary-light dark:text-text_secondary-dark text-sm">
              Searching colleges...
            </div>
          ) : suggestions.length > 0 ? (
            <ul className="py-2">
              {suggestions.map((college) => (
                <li
                  key={college._id}
                  onClick={() => handleSelect(college)}
                  className="px-4 py-3 hover:bg-background-light dark:hover:bg-background-dark cursor-pointer transition-colors border-b border-border-light/20 dark:border-border-dark/20 last:border-b-0"
                >
                  <div className="flex items-start gap-3">
                    <Building2 size={18} className="text-primary mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-text_primary-light dark:text-text_primary-dark text-sm truncate">
                        {college.name}
                      </div>
                      <div className="text-xs text-text_secondary-light dark:text-text_secondary-dark mt-0.5">
                        {college.city}, {college.state}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-4 text-center">
              <p className="text-text_secondary-light dark:text-text_secondary-dark text-sm mb-2">
                No colleges found
              </p>
              <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                Try a different search term or enter manually
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
