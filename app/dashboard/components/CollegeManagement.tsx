'use client'

import React, { useState, useEffect } from 'react'
import { Search, Plus, Edit2, Trash2, X, Building2, MapPin, Filter } from 'lucide-react'
import { collegeService, College } from '@/app/services/collegeService'

export default function CollegeManagement() {
  const [colleges, setColleges] = useState<College[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedState, setSelectedState] = useState('')
  const [selectedCity, setSelectedCity] = useState('')
  const [states, setStates] = useState<string[]>([])
  const [cities, setCities] = useState<string[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingCollege, setEditingCollege] = useState<College | null>(null)
  const [newCollege, setNewCollege] = useState({ name: '', city: '', state: '' })

  useEffect(() => {
    fetchColleges()
    fetchStates()
  }, [searchTerm, selectedState, selectedCity, page])

  useEffect(() => {
    if (selectedState) {
      fetchCities(selectedState)
    } else {
      setCities([])
      setSelectedCity('')
    }
  }, [selectedState])

  const fetchColleges = async () => {
    setLoading(true)
    const response = await collegeService.getColleges({
      search: searchTerm,
      state: selectedState,
      city: selectedCity,
      page,
      limit: 20
    })
    if (response.success) {
      setColleges(response.data)
      setTotalPages(response.pagination?.pages || 1)
    }
    setLoading(false)
  }

  const fetchStates = async () => {
    const response = await collegeService.getStates()
    if (response.success) {
      setStates(response.data)
    }
  }

  const fetchCities = async (state: string) => {
    const response = await collegeService.getCities(state)
    if (response.success) {
      setCities(response.data)
    }
  }

  const handleAddCollege = async () => {
    if (!newCollege.name || !newCollege.city || !newCollege.state) {
      alert('Please fill all fields')
      return
    }

    const response = await collegeService.addCollege(newCollege)
    if (response.success) {
      alert('College added successfully!')
      setShowAddModal(false)
      setNewCollege({ name: '', city: '', state: '' })
      fetchColleges()
      fetchStates()
    } else {
      alert(response.error || 'Failed to add college')
    }
  }

  const handleUpdateCollege = async () => {
    if (!editingCollege) return

    const response = await collegeService.updateCollege(editingCollege._id, {
      name: editingCollege.name,
      city: editingCollege.city,
      state: editingCollege.state
    })

    if (response.success) {
      alert('College updated successfully!')
      setEditingCollege(null)
      fetchColleges()
    } else {
      alert(response.error || 'Failed to update college')
    }
  }

  const handleDeleteCollege = async (id: string) => {
    if (!confirm('Are you sure you want to delete this college?')) return

    const response = await collegeService.deleteCollege(id)
    if (response.success) {
      alert('College deleted successfully!')
      fetchColleges()
    } else {
      alert(response.error || 'Failed to delete college')
    }
  }

  return (
    <div className="p-6 bg-background-light dark:bg-background-dark min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">
            College Management
          </h1>
          <p className="text-text_secondary-light dark:text-text_secondary-dark">
            Manage colleges database for user profiles
          </p>
        </div>

        {/* Filters */}
        <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-6 mb-6 border border-border-light dark:border-border-dark">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text_secondary-light dark:text-text_secondary-dark" size={20} />
                <input
                  type="text"
                  placeholder="Search colleges..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
                />
              </div>
            </div>
            <div>
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
              >
                <option value="">All States</option>
                {states.map(state => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
            </div>
            <div>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                disabled={!selectedState}
                className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark disabled:opacity-50"
              >
                <option value="">All Cities</option>
                {cities.map(city => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-4 flex justify-between items-center">
            <button
              onClick={() => {
                setSearchTerm('')
                setSelectedState('')
                setSelectedCity('')
                setPage(1)
              }}
              className="text-sm text-primary hover:underline"
            >
              Clear Filters
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-black rounded-lg font-semibold transition-all"
            >
              <Plus size={20} />
              Add College
            </button>
          </div>
        </div>

        {/* Colleges Table */}
        <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
              <p className="mt-4 text-text_secondary-light dark:text-text_secondary-dark">Loading colleges...</p>
            </div>
          ) : colleges.length === 0 ? (
            <div className="p-12 text-center">
              <Building2 size={48} className="mx-auto text-text_secondary-light dark:text-text_secondary-dark mb-4" />
              <p className="text-text_secondary-light dark:text-text_secondary-dark">No colleges found</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-background-light dark:bg-background-dark">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-text_primary-light dark:text-text_primary-dark">
                        College Name
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-text_primary-light dark:text-text_primary-dark">
                        City
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-text_primary-light dark:text-text_primary-dark">
                        State
                      </th>
                      <th className="px-6 py-4 text-right text-sm font-semibold text-text_primary-light dark:text-text_primary-dark">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-light dark:divide-border-dark">
                    {colleges.map((college) => (
                      <tr key={college._id} className="hover:bg-background-light dark:hover:bg-background-dark transition-colors">
                        <td className="px-6 py-4 text-sm text-text_primary-light dark:text-text_primary-dark">
                          {college.name}
                        </td>
                        <td className="px-6 py-4 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                          {college.city}
                        </td>
                        <td className="px-6 py-4 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                          {college.state}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => setEditingCollege(college)}
                              className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              onClick={() => handleDeleteCollege(college._id)}
                              className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="px-6 py-4 border-t border-border-light dark:border-border-dark flex items-center justify-between">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-4 py-2 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/10 transition-colors"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-4 py-2 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/10 transition-colors"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Add College Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-6 max-w-md w-full border border-border-light dark:border-border-dark">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark">Add New College</h3>
              <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-background-light dark:hover:bg-background-dark rounded-lg">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                  College Name *
                </label>
                <input
                  type="text"
                  value={newCollege.name}
                  onChange={(e) => setNewCollege({ ...newCollege, name: e.target.value })}
                  className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
                  placeholder="Enter college name"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                  City *
                </label>
                <input
                  type="text"
                  value={newCollege.city}
                  onChange={(e) => setNewCollege({ ...newCollege, city: e.target.value })}
                  className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
                  placeholder="Enter city"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                  State *
                </label>
                <input
                  type="text"
                  value={newCollege.state}
                  onChange={(e) => setNewCollege({ ...newCollege, state: e.target.value })}
                  className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
                  placeholder="Enter state"
                />
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg hover:bg-border-light/20 dark:hover:bg-border-dark/20 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddCollege}
                  className="flex-1 px-4 py-3 bg-primary hover:bg-primary/90 text-black rounded-lg font-semibold transition-all"
                >
                  Add College
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit College Modal */}
      {editingCollege && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-6 max-w-md w-full border border-border-light dark:border-border-dark">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark">Edit College</h3>
              <button onClick={() => setEditingCollege(null)} className="p-2 hover:bg-background-light dark:hover:bg-background-dark rounded-lg">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                  College Name *
                </label>
                <input
                  type="text"
                  value={editingCollege.name}
                  onChange={(e) => setEditingCollege({ ...editingCollege, name: e.target.value })}
                  className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                  City *
                </label>
                <input
                  type="text"
                  value={editingCollege.city}
                  onChange={(e) => setEditingCollege({ ...editingCollege, city: e.target.value })}
                  className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                  State *
                </label>
                <input
                  type="text"
                  value={editingCollege.state}
                  onChange={(e) => setEditingCollege({ ...editingCollege, state: e.target.value })}
                  className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
                />
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setEditingCollege(null)}
                  className="flex-1 px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg hover:bg-border-light/20 dark:hover:bg-border-dark/20 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateCollege}
                  className="flex-1 px-4 py-3 bg-primary hover:bg-primary/90 text-black rounded-lg font-semibold transition-all"
                >
                  Update College
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
