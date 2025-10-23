'use client'

import React, { useState, useEffect } from 'react'
import { AlertTriangle, X, Eye, EyeOff, Download, Trash2, Filter, Search } from 'lucide-react'
import errorLogger from '../../utils/errorLogger'

interface ErrorLog {
  timestamp: string
  level: 'error' | 'warn' | 'info' | 'debug'
  message: string
  context?: any
  stack?: string
  userId?: string
  endpoint?: string
}

export default function ErrorLogPanel() {
  const [logs, setLogs] = useState<ErrorLog[]>([])
  const [filteredLogs, setFilteredLogs] = useState<ErrorLog[]>([])
  const [isLoggingEnabled, setIsLoggingEnabled] = useState(true)
  const [selectedLevel, setSelectedLevel] = useState<string>('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [showDetails, setShowDetails] = useState<{[key: number]: boolean}>({})

  useEffect(() => {
    loadLogs()
  }, [])

  const loadLogs = () => {
    const allLogs = errorLogger.getAllLogs()
    setLogs(allLogs)
    setFilteredLogs(allLogs)
    setIsLoggingEnabled(errorLogger.isLoggingEnabled())
  }

  const toggleLogging = () => {
    const newState = !isLoggingEnabled
    errorLogger.toggleLogging(newState)
    setIsLoggingEnabled(newState)
  }

  const filterLogs = () => {
    let filtered = logs

    // Filter by level
    if (selectedLevel !== 'all') {
      filtered = filtered.filter(log => log.level === selectedLevel)
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(log => 
        log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.endpoint?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.userId?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    setFilteredLogs(filtered)
  }

  useEffect(() => {
    filterLogs()
  }, [selectedLevel, searchTerm, logs])

  const clearLogs = () => {
    errorLogger.clearLogs()
    loadLogs()
  }

  const exportLogs = () => {
    const data = errorLogger.exportLogs()
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `error-logs-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'error': return 'text-red-500 bg-red-50 dark:bg-red-900/20'
      case 'warn': return 'text-yellow-500 bg-yellow-50 dark:bg-yellow-900/20'
      case 'info': return 'text-blue-500 bg-blue-50 dark:bg-blue-900/20'
      case 'debug': return 'text-gray-500 bg-gray-50 dark:bg-gray-900/20'
      default: return 'text-gray-500 bg-gray-50 dark:bg-gray-900/20'
    }
  }

  const toggleDetails = (index: number) => {
    setShowDetails(prev => ({
      ...prev,
      [index]: !prev[index]
    }))
  }

  const stats = errorLogger.getErrorStats()

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-gradient-to-br from-red-500/10 to-red-500/20 rounded-2xl border border-red-500/20">
              <AlertTriangle size={28} className="text-red-500" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-text_primary-light dark:text-text_primary-dark">
                Error Logs
              </h1>
              <p className="text-text_secondary-light dark:text-text_secondary-dark mt-1">
                Monitor and manage application errors
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={toggleLogging}
              className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-all ${
                isLoggingEnabled 
                  ? 'bg-green-500 text-white hover:bg-green-600' 
                  : 'bg-gray-500 text-white hover:bg-gray-600'
              }`}
            >
              {isLoggingEnabled ? <Eye size={16} /> : <EyeOff size={16} />}
              {isLoggingEnabled ? 'Logging On' : 'Logging Off'}
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-br from-red-500/10 to-red-500/20 rounded-xl p-4 border border-red-500/20">
          <div className="text-2xl font-bold text-red-500">{stats.byLevel.error}</div>
          <div className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Errors</div>
        </div>
        <div className="bg-gradient-to-br from-yellow-500/10 to-yellow-500/20 rounded-xl p-4 border border-yellow-500/20">
          <div className="text-2xl font-bold text-yellow-500">{stats.byLevel.warn}</div>
          <div className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Warnings</div>
        </div>
        <div className="bg-gradient-to-br from-blue-500/10 to-blue-500/20 rounded-xl p-4 border border-blue-500/20">
          <div className="text-2xl font-bold text-blue-500">{stats.byLevel.info}</div>
          <div className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Info</div>
        </div>
        <div className="bg-gradient-to-br from-gray-500/10 to-gray-500/20 rounded-xl p-4 border border-gray-500/20">
          <div className="text-2xl font-bold text-gray-500">{stats.total}</div>
          <div className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Total</div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl shadow-xl border border-border-light/20 dark:border-border-dark/20 p-6 mb-6">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-text_secondary-light dark:text-text_secondary-dark" />
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="px-3 py-2 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg text-sm"
            >
              <option value="all">All Levels</option>
              <option value="error">Errors</option>
              <option value="warn">Warnings</option>
              <option value="info">Info</option>
              <option value="debug">Debug</option>
            </select>
          </div>
          
          <div className="flex items-center gap-2 flex-1 min-w-64">
            <Search size={16} className="text-text_secondary-light dark:text-text_secondary-dark" />
            <input
              type="text"
              placeholder="Search logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 px-3 py-2 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg text-sm"
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={loadLogs}
              className="px-4 py-2 bg-primary text-black rounded-lg hover:bg-primary/90 transition-all text-sm font-medium"
            >
              Refresh
            </button>
            <button
              onClick={exportLogs}
              className="px-4 py-2 bg-accent text-black rounded-lg hover:bg-accent/90 transition-all text-sm font-medium flex items-center gap-2"
            >
              <Download size={16} />
              Export
            </button>
            <button
              onClick={clearLogs}
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all text-sm font-medium flex items-center gap-2"
            >
              <Trash2 size={16} />
              Clear
            </button>
          </div>
        </div>
      </div>

      {/* Logs List */}
      <div className="bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl shadow-xl border border-border-light/20 dark:border-border-dark/20">
        <div className="p-6">
          <h2 className="text-xl font-semibold text-text_primary-light dark:text-text_primary-dark mb-4">
            Logs ({filteredLogs.length})
          </h2>
          
          {filteredLogs.length === 0 ? (
            <div className="text-center py-8">
              <AlertTriangle size={48} className="text-text_secondary-light dark:text-text_secondary-dark mx-auto mb-4" />
              <p className="text-text_secondary-light dark:text-text_secondary-dark">
                No logs found matching your criteria
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredLogs.slice().reverse().map((log, index) => (
                <div
                  key={index}
                  className="bg-background-light dark:bg-background-dark rounded-lg border border-border-light dark:border-border-dark p-4"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getLevelColor(log.level)}`}>
                          {log.level.toUpperCase()}
                        </span>
                        <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                          {new Date(log.timestamp).toLocaleString()}
                        </span>
                        {log.endpoint && (
                          <span className="text-xs text-accent bg-accent/10 px-2 py-1 rounded">
                            {log.endpoint}
                          </span>
                        )}
                        {log.userId && (
                          <span className="text-xs text-primary bg-primary/10 px-2 py-1 rounded">
                            User: {log.userId}
                          </span>
                        )}
                      </div>
                      <p className="text-text_primary-light dark:text-text_primary-dark mb-2">
                        {log.message}
                      </p>
                      {log.context && (
                        <button
                          onClick={() => toggleDetails(index)}
                          className="text-xs text-accent hover:text-accent/80 transition-colors"
                        >
                          {showDetails[index] ? 'Hide' : 'Show'} Details
                        </button>
                      )}
                    </div>
                  </div>
                  
                  {showDetails[index] && log.context && (
                    <div className="mt-4 p-3 bg-surface-light dark:bg-surface-dark rounded-lg border border-border-light dark:border-border-dark">
                      <pre className="text-xs text-text_secondary-light dark:text-text_secondary-dark whitespace-pre-wrap overflow-x-auto">
                        {JSON.stringify(log.context, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
